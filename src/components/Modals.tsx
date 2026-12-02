import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  Coins,
  Crown,
  LockKeyhole,
  Pause,
  Play,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { dramas, stories, subscriptionPlans, type Drama, type Story } from '../data'
import type { CheckoutIntent, PaymentProvider, UnlockTarget } from '../types'
import { DramaTitle } from './Shared'

const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n)

export function UnlockModal({
  target,
  coins,
  onClose,
  onUnlockWithCoins,
  onOpenTopUp,
  onChooseMonthlyPass,
}: {
  target: UnlockTarget | null
  coins: number
  onClose: () => void
  onUnlockWithCoins: (target: UnlockTarget) => void
  onOpenTopUp: () => void
  onChooseMonthlyPass: () => void
}) {
  if (!target) return null

  const isEpisode = target.kind === 'episode'
  const price = isEpisode ? target.episode.price : target.chapter.price
  const enoughCoins = coins >= price
  const title = isEpisode
    ? `${target.drama.title} ${target.drama.titleAccent ?? ''}`.trim()
    : target.story.title
  const itemLabel = isEpisode
    ? `Épisode ${target.episode.number} · ${target.episode.title}`
    : `Chapitre ${target.chapter.number} · ${target.chapter.title}`
  const thumb = isEpisode ? target.episode.image : target.story.banner
  const monthlyPlan = subscriptionPlans[0]

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Débloquer le contenu">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Fermer">
          <X size={17} />
        </button>

        <span className="eyebrow">
          <LockKeyhole size={12} /> {isEpisode ? 'ÉPISODE PREMIUM' : 'CHAPITRE PREMIUM'}
        </span>
        <h2 style={{ fontFamily: 'var(--serif)', fontSize: 28, margin: '12px 0 6px' }}>
          Poursuivre <em>{title}</em>
        </h2>
        <p style={{ margin: '0 0 20px', fontSize: 13.5, color: 'var(--text-secondary)' }}>{itemLabel}</p>

        <div
          style={{
            display: 'flex',
            gap: 14,
            alignItems: 'center',
            padding: 12,
            borderRadius: 'var(--radius)',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid var(--border)',
            marginBottom: 22,
          }}
        >
          <img
            src={thumb}
            alt={title}
            style={{ width: 92, height: 56, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }}
          />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12, color: 'var(--gold)', fontWeight: 600 }}>
              {isEpisode ? `${target.episode.duration} · Streaming HD` : `${target.chapter.minutes} min de lecture`}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
              Déblocage définitif dans votre bibliothèque.
            </div>
          </div>
        </div>

        <div
          style={{
            padding: 18,
            borderRadius: 'var(--radius)',
            background: '#16151d',
            border: '1px solid var(--gold-border)',
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <strong style={{ display: 'block', fontSize: 14.5 }}>
                Débloquer cet {isEpisode ? 'épisode' : 'chapitre'}
              </strong>
              <small style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Votre solde : <b style={{ color: 'var(--gold-bright)' }}>{coins} pièces</b>
              </small>
            </div>
            <span className="pill-badge gold" style={{ fontSize: 12 }}>
              <Coins size={12} /> {price} pièces
            </span>
          </div>

          {enoughCoins ? (
            <button className="btn btn-gold" style={{ width: '100%' }} onClick={() => onUnlockWithCoins(target)}>
              <Coins size={16} /> Débloquer maintenant · {price} pièces
            </button>
          ) : (
            <button className="btn btn-gold" style={{ width: '100%' }} onClick={onOpenTopUp}>
              Recharger via Wave / Orange Money <ArrowRight size={15} />
            </button>
          )}
        </div>

        <div
          style={{
            padding: 18,
            borderRadius: 'var(--radius)',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid var(--border)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div>
              <span className="eyebrow" style={{ fontSize: 9.5 }}>
                <Crown size={11} /> ACCÈS ILLIMITÉ
              </span>
              <strong style={{ display: 'block', fontSize: 14.5, marginTop: 4 }}>{monthlyPlan.name}</strong>
              <small style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Tout le catalogue débloqué · {fmt(monthlyPlan.price)} FCFA/mois
              </small>
            </div>
            <button className="btn btn-outline-gold btn-sm" onClick={onChooseMonthlyPass}>
              S’abonner
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function CheckoutModal({
  intent,
  onClose,
  onComplete,
}: {
  intent: CheckoutIntent | null
  onClose: () => void
  onComplete: (intent: CheckoutIntent, provider: PaymentProvider, phone: string) => void
}) {
  const [provider, setProvider] = useState<PaymentProvider>('wave')
  const [phone, setPhone] = useState('+221 77 458 21 90')
  const [processing, setProcessing] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    setProcessing(false)
    setDone(false)
  }, [intent])

  if (!intent) return null

  const amount = intent.kind === 'pack' ? intent.pack.price : intent.plan.price
  const label =
    intent.kind === 'pack'
      ? `${intent.pack.coins} pièces AUREA (${intent.pack.label})`
      : `${intent.plan.name} (${intent.plan.period})`

  const handleConfirm = () => {
    if (!phone.trim()) return
    setProcessing(true)
    window.setTimeout(() => {
      setProcessing(false)
      setDone(true)
      window.setTimeout(() => {
        onComplete(intent, provider, phone)
      }, 650)
    }, 900)
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Paiement Mobile Money">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Fermer">
          <X size={17} />
        </button>

        <span className="eyebrow">
          <ShieldCheck size={12} /> PAIEMENT MOBILE INSTANTANÉ
        </span>
        <h2 style={{ fontFamily: 'var(--serif)', fontSize: 28, margin: '12px 0 6px' }}>
          Finaliser votre <em>règlement</em>
        </h2>
        <p style={{ margin: '0 0 18px', fontSize: 13.5, color: 'var(--text-secondary)' }}>{label}</p>

        <div className="provider-grid">
          <button
            type="button"
            className={`provider-option ${provider === 'wave' ? 'selected' : ''}`}
            onClick={() => setProvider('wave')}
          >
            <span className="provider-logo wave">W</span>
            <div>
              <strong style={{ display: 'block', fontSize: 13.5 }}>Wave</strong>
              <small style={{ fontSize: 11, color: 'var(--text-muted)' }}>Validation instantanée</small>
            </div>
          </button>

          <button
            type="button"
            className={`provider-option ${provider === 'orange' ? 'selected' : ''}`}
            onClick={() => setProvider('orange')}
          >
            <span className="provider-logo orange">OM</span>
            <div>
              <strong style={{ display: 'block', fontSize: 13.5 }}>Orange Money</strong>
              <small style={{ fontSize: 11, color: 'var(--text-muted)' }}>Confirmation #144# / Max it</small>
            </div>
          </button>
        </div>

        <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 7 }}>
          <Smartphone size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Numéro Mobile Money
        </label>
        <input
          className="phone-field"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+221 77 000 00 00"
        />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 0',
            marginTop: 18,
            borderTop: '1px solid var(--border)',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Total à régler</span>
          <strong style={{ fontFamily: 'var(--serif)', fontSize: 24, color: 'var(--gold-bright)' }}>
            {fmt(amount)} <small style={{ fontFamily: 'var(--sans)', fontSize: 12 }}>FCFA</small>
          </strong>
        </div>

        <button
          className="btn btn-gold"
          style={{ width: '100%', marginTop: 20 }}
          disabled={processing || done || !phone.trim()}
          onClick={handleConfirm}
        >
          {done ? (
            <>
              <Check size={16} /> Paiement confirmé
            </>
          ) : processing ? (
            <>Envoi de la demande {provider === 'wave' ? 'Wave' : 'Orange Money'}…</>
          ) : (
            <>
              Payer {fmt(amount)} FCFA avec {provider === 'wave' ? 'Wave' : 'Orange Money'}
            </>
          )}
        </button>

        <p style={{ margin: '14px 0 0', textAlign: 'center', fontSize: 11, color: 'var(--text-muted)' }}>
          Aperçu interactif · simulation sans débit réel.
        </p>
      </div>
    </div>
  )
}

export function TrailerModal({
  drama,
  onClose,
  onWatchEpisodeOne,
}: {
  drama: Drama | null
  onClose: () => void
  onWatchEpisodeOne: (drama: Drama) => void
}) {
  const [playing, setPlaying] = useState(true)
  const [muted, setMuted] = useState(false)
  const [pct, setPct] = useState(14)

  useEffect(() => {
    setPlaying(true)
    setPct(8)
  }, [drama?.id])

  useEffect(() => {
    if (!drama || !playing) return
    const timer = window.setInterval(() => {
      setPct((p) => (p >= 100 ? 0 : p + 1.4))
    }, 350)
    return () => window.clearInterval(timer)
  }, [drama, playing])

  if (!drama) return null

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Bande-annonce officielle">
      <div className="modal-card wide" style={{ padding: 0, overflow: 'hidden' }} onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            position: 'relative',
            aspectRatio: '16 / 9',
            background: '#050507',
            overflow: 'hidden',
          }}
        >
          <div
            className={`player-visual ${playing ? 'is-playing' : ''}`}
            style={{ backgroundImage: `url("${drama.banner}")` }}
          />
          <div className="player-vignette" />

          <div className="player-hud-top">
            <span className="pill-badge gold">
              <Sparkles size={11} /> BANDE-ANNONCE · {drama.trailerDuration}
            </span>
            <button className="modal-close" style={{ position: 'static' }} onClick={onClose} aria-label="Fermer">
              <X size={16} />
            </button>
          </div>

          <button
            className="player-center-btn"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Mettre en pause' : 'Lire'}
          >
            {playing ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" style={{ marginLeft: 3 }} />}
          </button>

          <div className="player-cue-caption">« {drama.trailerTagline} »</div>

          <div className="player-controls">
            <div
              className="player-scrubber"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                setPct(Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)))
              }}
            >
              <div className="player-scrubber-fill" style={{ width: `${pct}%` }} />
            </div>
            <div className="player-controls-row">
              <div className="player-ctrl-group">
                <button className="player-icon-btn" onClick={() => setPlaying((p) => !p)} aria-label="Lecture / Pause">
                  {playing ? <Pause size={15} /> : <Play size={15} />}
                </button>
                <button className="player-icon-btn" onClick={() => setMuted((m) => !m)} aria-label="Son">
                  {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                </button>
                <span className="player-time">
                  <DramaTitle drama={drama} /> · Bande-annonce
                </span>
              </div>
              <button className="btn btn-gold btn-sm" onClick={() => onWatchEpisodeOne(drama)}>
                <Play size={13} fill="currentColor" /> Regarder l’épisode 1
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function SearchModal({
  open,
  onClose,
  onSelectDrama,
  onSelectStory,
}: {
  open: boolean
  onClose: () => void
  onSelectDrama: (d: Drama) => void
  onSelectStory: (s: Story) => void
}) {
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState<'all' | 'dramas' | 'stories'>('all')

  const matchedDramas = useMemo(() => {
    const q = query.trim().toLowerCase()
    return dramas.filter((d) =>
      `${d.title} ${d.titleAccent ?? ''} ${d.genre} ${d.synopsis} ${d.cast.join(' ')}`.toLowerCase().includes(q)
    )
  }, [query])

  const matchedStories = useMemo(() => {
    const q = query.trim().toLowerCase()
    return stories.filter((s) => `${s.title} ${s.author} ${s.genre} ${s.synopsis}`.toLowerCase().includes(q))
  }, [query])

  if (!open) return null

  return (
    <div className="search-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Rechercher sur AUREA">
      <div className="search-panel" onClick={(e) => e.stopPropagation()}>
        <div className="search-input-bar">
          <Search size={19} style={{ color: 'var(--gold)' }} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une série, une histoire, un acteur ou un genre…"
          />
          <button className="icon-btn" onClick={onClose} aria-label="Fermer la recherche">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, padding: '14px 22px 0' }}>
          {(['all', 'dramas', 'stories'] as const).map((tab) => (
            <button
              key={tab}
              className={`chip-btn ${scope === tab ? 'active' : ''}`}
              onClick={() => setScope(tab)}
            >
              {tab === 'all' ? 'Tout' : tab === 'dramas' ? 'Séries' : 'Histoires'}
            </button>
          ))}
        </div>

        <div className="search-results-body">
          {scope !== 'stories' && matchedDramas.length > 0 && (
            <div style={{ marginBottom: 18 }}>
              <span className="eyebrow" style={{ marginBottom: 10 }}>
                SÉRIES ({matchedDramas.length})
              </span>
              {matchedDramas.slice(0, 5).map((d) => (
                <button
                  key={d.id}
                  className="search-result-row"
                  onClick={() => {
                    onSelectDrama(d)
                    onClose()
                  }}
                >
                  <img src={d.image} alt={d.title} />
                  <div style={{ flex: 1 }}>
                    <strong style={{ display: 'block', fontFamily: 'var(--serif)', fontSize: 16 }}>
                      <DramaTitle drama={d} />
                    </strong>
                    <small style={{ color: 'var(--text-muted)' }}>
                      {d.genre} · {d.episodes.length} épisodes
                    </small>
                  </div>
                  <span className="pill-badge gold">Série</span>
                </button>
              ))}
            </div>
          )}

          {scope !== 'dramas' && matchedStories.length > 0 && (
            <div>
              <span className="eyebrow" style={{ marginBottom: 10 }}>
                HISTOIRES ({matchedStories.length})
              </span>
              {matchedStories.slice(0, 4).map((s) => (
                <button
                  key={s.id}
                  className="search-result-row"
                  onClick={() => {
                    onSelectStory(s)
                    onClose()
                  }}
                >
                  <img src={s.cover} alt={s.title} style={{ width: 46, height: 64 }} />
                  <div style={{ flex: 1 }}>
                    <strong style={{ display: 'block', fontFamily: 'var(--serif)', fontSize: 16 }}>{s.title}</strong>
                    <small style={{ color: 'var(--text-muted)' }}>
                      par {s.author} · {s.chapters.length} chapitres
                    </small>
                  </div>
                  <span className="pill-badge">
                    <BookOpen size={10} /> Histoire
                  </span>
                </button>
              ))}
            </div>
          )}

          {matchedDramas.length === 0 && matchedStories.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '28px 0' }}>
              Aucun résultat pour « {query} ».
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
