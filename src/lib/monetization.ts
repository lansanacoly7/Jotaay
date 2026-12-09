import { apiFetch, getErrorMessage } from './api'
import type { CheckoutIntent, PaymentProvider, Transaction } from '../types'
import type { CoinPack, SubscriptionPlan } from '../data'

function isRecord(v: unknown): v is Record<string, unknown> { return typeof v === 'object' && v !== null }
function toNumber(v: unknown, fallback = 0): number { if (typeof v === 'number' && Number.isFinite(v)) return v; if (typeof v === 'string' && v.trim() && !Number.isNaN(Number(v))) return Number(v); return fallback }
function toString(v: unknown, fallback = ''): string { return typeof v === 'string' && v.trim() ? v : fallback }
function pickArray(obj: unknown, keys: string[]): unknown[] { if (!isRecord(obj)) return []; for (const k of keys) { const v = obj[k]; if (Array.isArray(v)) return v } return [] }

export function normalizeCoinPack(raw: unknown, index = 0): CoinPack | null {
  if (!isRecord(raw)) return null
  const id = toString(raw.id ?? raw._id ?? raw.slug ?? raw.code, `pack-${index}`)
  const coins = toNumber(raw.coins ?? raw.amount ?? raw.credits, 0)
  const price = toNumber(raw.price ?? raw.amount_fcfa ?? raw.fcfa ?? raw.price_fcfa, 0)
  if (!id || coins <= 0 || price <= 0) return null
  const bonusNum = toNumber(raw.bonus_coins ?? raw.bonusCoins, NaN)
  const bonusStr = toString(raw.bonus, '')
  const bonus = bonusStr || (Number.isFinite(bonusNum) && bonusNum > 0 ? `+${bonusNum} offerts` : undefined)
  const label = toString(raw.label ?? raw.name ?? raw.title, `${coins} crédits`)
  const popular = Boolean(raw.popular ?? raw.is_popular ?? raw.featured)
  return { id, coins, bonus, price, label, popular }
}

export function normalizePlan(raw: unknown): SubscriptionPlan | null {
  if (!isRecord(raw)) return null
  const rawId = toString(raw.id ?? raw._id ?? raw.slug ?? raw.code).toLowerCase()
  const id: SubscriptionPlan['id'] | null = rawId === 'mensuel' || rawId === 'monthly' ? 'monthly' : rawId === 'annuel' || rawId === 'annual' ? 'annual' : null
  if (!id) return null
  const name = toString(raw.name ?? raw.title, id === 'monthly' ? 'Accès mensuel' : 'Accès annuel')
  const price = toNumber(raw.price ?? raw.amount_fcfa ?? raw.fcfa ?? raw.price_fcfa, id === 'monthly' ? 3000 : 28000)
  const period = toString(raw.period ?? raw.billing_period, id === 'monthly' ? 'mois' : 'an')
  const badge = raw.badge == null ? undefined : toString(raw.badge)
  const savings = raw.savings == null ? undefined : toString(raw.savings)
  const perksRaw = raw.perks ?? raw.features ?? raw.benefits
  const perks = Array.isArray(perksRaw) ? perksRaw.map((p: unknown) => toString(p)).filter(Boolean) : []
  return { id, name, price, period, badge: badge || undefined, savings: savings || undefined, perks: perks.length ? perks : ['Accès illimité à tout le catalogue'] }
}

function normalizeProvider(v: unknown): PaymentProvider { const s = toString(v).toLowerCase(); return (s.includes('orange') || s === 'om') ? 'orange' : 'wave' }
function normalizeTxKind(v: unknown): Transaction['kind'] { const s = toString(v).toLowerCase(); if (s.includes('sub') || s.includes('pass') || s.includes('premium') || s.includes('abo')) return 'subscription'; if (s.includes('debit') || s.includes('unlock') || s.includes('spent') || s.includes('purchase')) return 'debit'; return 'credit' }
function formatDateLabel(value: unknown): string { const s = toString(value); if (!s) return "À l'instant"; const d = new Date(s); if (Number.isNaN(d.getTime())) return s; const now = new Date(); if (d.toDateString() === now.toDateString()) return "Aujourd'hui"; return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(d) }

export function normalizeTransaction(raw: unknown, index: number): Transaction | null {
  if (!isRecord(raw)) return null
  const id = toString(raw.id ?? raw.uuid ?? raw.reference, `tx-${index}-${Date.now()}`)
  const title = toString(raw.title ?? raw.label ?? raw.type_label ?? raw.description, 'Transaction')
  const detail = toString(raw.detail ?? raw.subtitle ?? raw.description_detail ?? raw.provider_reference ?? raw.phone ?? '', 'JOTAAY')
  const date = formatDateLabel(raw.date ?? raw.created_at ?? raw.createdAt ?? raw.timestamp)
  const amountRaw = raw.amountLabel ?? raw.amount_label
  let amountLabel = toString(amountRaw, '')
  if (!amountLabel) {
    const coins = raw.coins ?? raw.amount_coins ?? raw.credits
    const n = toNumber(coins, NaN)
    if (Number.isFinite(n) && n !== 0) { const sign = n > 0 ? '+' : ''; amountLabel = `${sign}${n} crédits` }
    else { const fcfa = toNumber(raw.amount_fcfa ?? raw.amount ?? raw.price, NaN); amountLabel = (Number.isFinite(fcfa) && fcfa > 0) ? `${new Intl.NumberFormat('fr-FR').format(fcfa)} FCFA` : '—' }
  }
  return { id, title, detail, date, amountLabel, kind: normalizeTxKind(raw.kind ?? raw.type ?? raw.direction), provider: normalizeProvider(raw.provider ?? raw.payment_provider ?? raw.method) }
}

export function parseWallet(data: unknown): { coins: number; hasPass: boolean; transactions: Transaction[]; unlockedIds: string[] } {
  const root = isRecord(data) ? data : {}
  const wallet = isRecord(root.wallet) ? root.wallet : root
  const coins = toNumber(wallet.coins ?? root.coins ?? 0, 0)
  const hasPass = Boolean(wallet.hasPass ?? wallet.has_pass ?? wallet.is_premium ?? root.hasPass ?? root.has_pass)
  const txRaw = pickArray(wallet, ['transactions', 'history']).length ? pickArray(wallet, ['transactions', 'history']) : pickArray(root, ['transactions', 'history'])
  const transactions = txRaw.map((t, i) => normalizeTransaction(t, i)).filter((t): t is Transaction => Boolean(t))
  return { coins, hasPass, transactions, unlockedIds: [] }
}

export async function fetchWallet(): Promise<{ coins: number; hasPass: boolean; transactions: Transaction[]; unlockedIds: string[] }> {
  const data = await apiFetch<unknown>('/wallet')
  return parseWallet(data)
}

export async function fetchCoinPacks(fallback: CoinPack[]): Promise<CoinPack[]> {
  try {
    const data = await apiFetch<unknown>('/monetization/coin-packs')
    const list = Array.isArray(data) ? data : isRecord(data) ? (Array.isArray((data as any).results) ? (data as any).results : Array.isArray((data as any).items) ? (data as any).items : Array.isArray((data as any).packs) ? (data as any).packs : []) : []
    const mapped = list.map((p: unknown, i: number) => normalizeCoinPack(p, i)).filter((p: CoinPack | null): p is CoinPack => Boolean(p))
    return mapped.length > 0 ? mapped : fallback
  } catch { return fallback }
}

export async function fetchPlans(fallback: SubscriptionPlan[]): Promise<SubscriptionPlan[]> {
  try {
    const data = await apiFetch<unknown>('/monetization/plans')
    const list = Array.isArray(data) ? data : isRecord(data) ? (Array.isArray((data as any).results) ? (data as any).results : Array.isArray((data as any).items) ? (data as any).items : Array.isArray((data as any).plans) ? (data as any).plans : []) : []
    const mapped = list.map((p: unknown) => normalizePlan(p)).filter((p: SubscriptionPlan | null): p is SubscriptionPlan => Boolean(p))
    return mapped.length > 0 ? mapped : fallback
  } catch { return fallback }
}

function makeIdempotencyKey(): string { try { return crypto.randomUUID() } catch { return `idemp-${Date.now()}-${Math.random().toString(16).slice(2)}` } }
function backendPlanId(id: SubscriptionPlan['id']): string { return id === 'monthly' ? 'mensuel' : 'annuel' }

export async function checkout(intent: CheckoutIntent, provider: PaymentProvider, phone: string): Promise<any> {
  const payload = {
    kind: intent.kind,
    itemId: intent.kind === 'pack' ? intent.pack.id : backendPlanId(intent.plan.id),
    provider,
    phone,
    idempotencyKey: makeIdempotencyKey(),
  }
  return apiFetch<any>('/payments/checkout', { method: 'POST', body: payload })
}

export async function unlockContent(target: { kind: 'episode' | 'chapter'; contentId: string; dramaId?: string; storyId?: string }): Promise<any> {
  return apiFetch<any>('/wallet/unlock', { method: 'POST', body: { kind: target.kind, targetId: target.contentId } })
}

export function isInsufficientBalanceError(error: unknown): boolean {
  const anyErr = error as { status?: number; details?: unknown; message?: string }
  if (anyErr?.status === 402) return true
  const details = anyErr?.details
  if (isRecord(details) && (details.code === 'INSUFFICIENT_COINS' || details.code === 'insufficient_coins')) return true
  const msg = getErrorMessage(error, '').toLowerCase()
  return msg.includes('insuffisant') || msg.includes('insufficient') || msg.includes('not enough')
}

