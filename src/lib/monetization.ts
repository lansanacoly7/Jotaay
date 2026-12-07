import { apiFetch, getErrorMessage } from './api'
import type { CheckoutIntent, PaymentProvider, Transaction } from '../types'
import type { CoinPack, SubscriptionPlan } from '../data'

export type WalletResponse = {
  coins?: number
  balance?: number
  credits?: number
  has_pass?: boolean
  hasPass?: boolean
  is_premium?: boolean
  premium?: boolean
  pass_active?: boolean
  transactions?: unknown[]
  history?: unknown[]
  unlocked_ids?: unknown[]
  unlocked?: unknown[]
  unlocks?: unknown[]
  [key: string]: unknown
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

function toNumber(v: unknown, fallback = 0): number {
  if (typeof v === 'number' && Number.isFinite(v)) return v
  if (typeof v === 'string' && v.trim() && !Number.isNaN(Number(v))) return Number(v)
  return fallback
}

function toString(v: unknown, fallback = ''): string {
  return typeof v === 'string' && v.trim() ? v : fallback
}

function pickArray(obj: unknown, keys: string[]): unknown[] {
  if (!isRecord(obj)) return []
  for (const k of keys) {
    const v = obj[k]
    if (Array.isArray(v)) return v
  }
  return []
}

export function normalizeCoinPack(raw: unknown, index: number): CoinPack | null {
  if (!isRecord(raw)) return null
  const coins = toNumber(raw.coins ?? raw.amount ?? raw.coin_amount, NaN)
  const price = toNumber(raw.price ?? raw.amount_fcfa ?? raw.price_fcfa ?? raw.fcfa, NaN)
  if (!Number.isFinite(coins) || !Number.isFinite(price)) return null
  const id = toString(raw.id ?? raw.slug ?? raw.code, `pack-${coins}-${price}-${index}`)
  const bonus = toString(raw.bonus ?? raw.bonus_label ?? raw.label_bonus, '')
  const label = toString(raw.label ?? raw.name ?? raw.title, `${coins} crédits`)
  const popular = Boolean(raw.popular ?? raw.is_popular ?? raw.featured)
  return { id, coins, price, label, bonus: bonus || undefined, popular }
}

export function normalizePlan(raw: unknown): SubscriptionPlan | null {
  if (!isRecord(raw)) return null
  const idRaw = toString(raw.id ?? raw.slug ?? raw.code ?? raw.period, '').toLowerCase()
  const id: 'monthly' | 'annual' = idRaw.includes('annual') || idRaw.includes('year') ? 'annual' : 'monthly'
  const name = toString(raw.name ?? raw.title, id === 'annual' ? 'Pass Annuel' : 'Pass Mensuel')
  const price = toNumber(raw.price ?? raw.amount_fcfa ?? raw.price_fcfa ?? raw.fcfa, NaN)
  if (!Number.isFinite(price)) return null
  const period = toString(raw.period_label ?? raw.period ?? (id === 'annual' ? 'an' : 'mois'), id === 'annual' ? 'an' : 'mois')
  const badge = toString(raw.badge ?? raw.tag, '')
  const savings = toString(raw.savings ?? raw.savings_label, '')
  const perksRaw = raw.perks ?? raw.features ?? raw.benefits
  const perks = Array.isArray(perksRaw)
    ? perksRaw.map((p) => (typeof p === 'string' ? p : isRecord(p) ? toString(p.label ?? p.name ?? p.title) : '')).filter(Boolean)
    : []
  return { id, name, price, period, badge: badge || undefined, savings: savings || undefined, perks: perks.length ? perks : ['Accès premium AUREA'] }
}

function normalizeProvider(v: unknown): Transaction['provider'] {
  const s = toString(v).toLowerCase()
  if (s.includes('wave')) return 'wave'
  if (s.includes('orange')) return 'orange'
  if (s.includes('wallet') || s.includes('coin')) return 'wallet'
  return undefined
}

function normalizeTxKind(v: unknown): Transaction['kind'] {
  const s = toString(v).toLowerCase()
  if (s.includes('debit') || s.includes('unlock') || s.includes('spent') || s.includes('purchase')) return 'debit'
  if (s.includes('sub') || s.includes('pass') || s.includes('plan')) return 'subscription'
  return 'credit'
}

function formatDateLabel(v: unknown): string {
  const s = toString(v)
  if (!s) return "À l'instant"
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return s
  const now = new Date()
  const sameDay = d.toDateString() === now.toDateString()
  if (sameDay) return "Aujourd'hui"
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(d)
}

export function normalizeTransaction(raw: unknown, index: number): Transaction | null {
  if (!isRecord(raw)) return null
  const id = toString(raw.id ?? raw.uuid ?? raw.reference, `tx-${index}-${Date.now()}`)
  const title = toString(raw.title ?? raw.label ?? raw.type_label ?? raw.description, 'Transaction')
  const detail = toString(raw.detail ?? raw.subtitle ?? raw.description_detail ?? raw.provider_reference ?? raw.phone ?? '', '')
  const date = formatDateLabel(raw.date ?? raw.created_at ?? raw.createdAt ?? raw.timestamp)
  const amountRaw = raw.amount_label ?? raw.amountLabel
  let amountLabel = toString(amountRaw, '')
  if (!amountLabel) {
    const coins = raw.coins ?? raw.amount_coins ?? raw.credits
    const n = toNumber(coins, NaN)
    if (Number.isFinite(n) && n !== 0) {
      const sign = n > 0 ? '+' : ''
      amountLabel = `${sign}${n} crédits`
    } else {
      const fcfa = toNumber(raw.amount_fcfa ?? raw.amount ?? raw.price, NaN)
      if (Number.isFinite(fcfa) && fcfa > 0) amountLabel = `${new Intl.NumberFormat('fr-FR').format(fcfa)} FCFA`
      else amountLabel = '—'
    }
  }
  const kind = normalizeTxKind(raw.kind ?? raw.type ?? raw.direction)
  const provider = normalizeProvider(raw.provider ?? raw.payment_provider ?? raw.method)
  return { id, title, detail: detail || 'AUREA', date, amountLabel, kind, provider }
}

export function parseWallet(data: unknown): { coins: number; hasPass: boolean; transactions: Transaction[]; unlockedIds: string[] } {
  const root = isRecord(data) ? data : {}
  const wallet = isRecord(root.wallet) ? root.wallet : root
  const coins = toNumber(wallet.coins ?? wallet.balance ?? wallet.credits ?? root.coins ?? root.balance, 0)
  const hasPass = Boolean(
    wallet.has_pass ?? wallet.hasPass ?? wallet.is_premium ?? wallet.premium ?? wallet.pass_active ??
    root.has_pass ?? root.hasPass ?? root.is_premium ?? root.premium ?? root.pass_active
  )
  const txRaw = pickArray(wallet, ['transactions', 'history']).length
    ? pickArray(wallet, ['transactions', 'history'])
    : pickArray(root, ['transactions', 'history'])
  const transactions = txRaw.map((t, i) => normalizeTransaction(t, i)).filter((t): t is Transaction => Boolean(t))

  const unlockedRaw = pickArray(wallet, ['unlocked_ids', 'unlocked', 'unlocks']).length
    ? pickArray(wallet, ['unlocked_ids', 'unlocked', 'unlocks'])
    : pickArray(root, ['unlocked_ids', 'unlocked', 'unlocks'])
  const unlockedIds = unlockedRaw
    .map((u) => {
      if (typeof u === 'string' || typeof u === 'number') return String(u)
      if (isRecord(u)) return toString(u.id ?? u.content_id ?? u.episode_id ?? u.chapter_id ?? u.target_id)
      return ''
    })
    .filter(Boolean)

  return { coins, hasPass, transactions, unlockedIds }
}

export async function fetchWallet(): Promise<{ coins: number; hasPass: boolean; transactions: Transaction[]; unlockedIds: string[] }> {
  const data = await apiFetch<WalletResponse>('/api/wallet')
  return parseWallet(data)
}

export async function fetchCoinPacks(fallback: CoinPack[]): Promise<CoinPack[]> {
  try {
    const data = await apiFetch<unknown>('/api/monetization/coin-packs')
    const list = Array.isArray(data) ? data : isRecord(data) ? (Array.isArray(data.results) ? data.results : Array.isArray(data.items) ? data.items : Array.isArray(data.packs) ? data.packs : []) : []
    const mapped = list.map((p, i) => normalizeCoinPack(p, i)).filter((p): p is CoinPack => Boolean(p))
    return mapped.length > 0 ? mapped : fallback
  } catch {
    return fallback
  }
}

export async function fetchPlans(fallback: SubscriptionPlan[]): Promise<SubscriptionPlan[]> {
  try {
    const data = await apiFetch<unknown>('/api/monetization/plans')
    const list = Array.isArray(data) ? data : isRecord(data) ? (Array.isArray(data.results) ? data.results : Array.isArray(data.items) ? data.items : Array.isArray(data.plans) ? data.plans : []) : []
    const mapped = list.map((p) => normalizePlan(p)).filter((p): p is SubscriptionPlan => Boolean(p))
    return mapped.length > 0 ? mapped : fallback
  } catch {
    return fallback
  }
}

export type CheckoutRequest = {
  provider: PaymentProvider
  phone: string
  pack_id?: string
  plan_id?: string
  type: 'pack' | 'subscription'
}

export async function checkout(intent: CheckoutIntent, provider: PaymentProvider, phone: string): Promise<unknown> {
  const payload: CheckoutRequest = {
    provider,
    phone,
    type: intent.kind,
    ...(intent.kind === 'pack' ? { pack_id: intent.pack.id } : { plan_id: intent.plan.id }),
  }
  return apiFetch<unknown>('/api/payments/checkout', {
    method: 'POST',
    body: payload,
  })
}

export type UnlockRequest = {
  content_type: 'episode' | 'chapter'
  content_id: string
  drama_id?: string
  story_id?: string
}

export async function unlockContent(target: { kind: 'episode' | 'chapter'; contentId: string; dramaId?: string; storyId?: string }): Promise<unknown> {
  const payload: UnlockRequest = {
    content_type: target.kind,
    content_id: target.contentId,
    ...(target.dramaId ? { drama_id: target.dramaId } : {}),
    ...(target.storyId ? { story_id: target.storyId } : {}),
  }
  return apiFetch<unknown>('/api/wallet/unlock', {
    method: 'POST',
    body: payload,
  })
}

export function isInsufficientBalanceError(error: unknown): boolean {
  if (!isRecord(error) && !(error instanceof Error)) return false
  const msg = getErrorMessage(error, '').toLowerCase()
  if (msg.includes('insuffisant') || msg.includes('solde') || msg.includes('insufficient') || msg.includes('not enough')) {
    // avoid false positives for generic network messages
    if (msg.includes('insuffisant') || msg.includes('insufficient') || msg.includes('not enough')) return true
    // "solde" alone can appear in other contexts; check status/details too
  }
  const anyErr = error as { status?: number; details?: unknown; message?: string }
  if (anyErr.status === 402 || anyErr.status === 409 || anyErr.status === 400) {
    const details = anyErr.details
    const detailsText = typeof details === 'string' ? details.toLowerCase() : JSON.stringify(details ?? '').toLowerCase()
    if (detailsText.includes('insuffisant') || detailsText.includes('insufficient') || detailsText.includes('balance') || detailsText.includes('solde')) return true
    const m = (anyErr.message || '').toLowerCase()
    if (m.includes('insuffisant') || m.includes('insufficient') || m.includes('not enough')) return true
  }
  return false
}
