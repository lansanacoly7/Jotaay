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

const fmt = (n: number) => new Intl.NumberFormat('en-US').format(n)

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
    ? `Episode ${target.episode.number} · ${target.episode.title}`
    : `Chapter ${target.chapter.number} · ${target.chapter.title}`
  const thumb = isEpisode ? target.episode.image : target.story.banner
  const monthlyPlan = subscriptionPlans[0]

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Unlock premium content">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close modal">
          <X size={17} />
        </button>

        <span className="eyebrow">
          <LockKeyhole size={12} /> PREMIUM {isEpisode ? 'EPISODE' : 'CHAPTER'}
        </span>
        <h2 style={{ fontFamily: 'var(--serif)', fontSize: 28, margin: '10px 0 6px' }}>
          Continue <em>{title}</em>
        </h2>
        <p style={{ margin: '0 0 18px', fontSize: 13.5, color: 'var(--text-secondary)' }}>{itemLabel}</p>

        <div
          style={{
            display: 'flex',
            gap: 14,
            alignItems: 'center',
            padding: 12,
            borderRadius: 'var(--radius)',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            marginBottom: 20,
          }}
        >
          <img
            src={thumb}
            alt={title}
            style={{ width: 92, height: 56, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }}
          />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12, color: 'var(--gold)', fontWeight: 700 }}>
              {isEpisode ? `${target.episode.duration} · HD Stream` : `${target.chapter.minutes} min read`}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
              Instant permanent unlock in your AUREA library.
            </div>
          </div>
        </div>

        <div
          style={{
            padding: 16,
            borderRadius: 'var(--radius)',
            background: '#17161e',
            border: '1px solid var(--gold-border)',
            marginBottom: 12,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div>
              <strong style={{ display: 'block', fontSize: 14.5 }}>
                Unlock this {isEpisode ? 'episode' : 'chapter'}
              </strong>
              <small style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Wallet balance: <b style={{ color: 'var(--gold-bright)' }}>{coins} Coins</b>
              </small>
            </div>
            <span className="pill-badge gold" style={{ fontSize: 12 }}>
              <Coins size={12} /> {price} Coins
            </span>
          </div>

          {enoughCoins ? (
            <button className="btn btn-gold" style={{ width: '100%' }} onClick={() => onUnlockWithCoins(target)}>
              <Coins size={16} /> Unlock Now · {price} Coins
            </button>
          ) : (
            <button className="btn btn-gold" style={{ width: '100%' }} onClick={onOpenTopUp}>
              Top Up Coins via Wave / Orange Money <ArrowRight size={15} />
            </button>
          )}
        </div>

        <div
          style={{
            padding: 16,
            borderRadius: 'var(--radius)',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div>
              <span className="eyebrow" style={{ fontSize: 9.5 }}>
                <Crown size={11} /> UNLIMITED ACCESS
              </span>
              <strong style={{ display: 'block', fontSize: 14.5, marginTop: 4 }}>{monthlyPlan.name}</strong>
              <small style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                All dramas &amp; stories unlocked · {fmt(monthlyPlan.price)} FCFA/mo
              </small>
            </div>
            <button className="btn btn-outline-gold btn-sm" onClick={onChooseMonthlyPass}>
              Subscribe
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
      ? `${intent.pack.coins} AUREA Coins (${intent.pack.label})`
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
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Mobile money checkout">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close payment modal">
          <X size={17} />
        </button>

        <span className="eyebrow">
          <ShieldCheck size={12} /> INSTANT MOBILE CHECKOUT
        </span>
        <h2 style={{ fontFamily: 'var(--serif)', fontSize: 28, margin: '10px 0 6px' }}>
          Complete your <em>payment</em>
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
              <small style={{ fontSize: 11, color: 'var(--text-muted)' }}>Instant app approval</small>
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
              <small style={{ fontSize: 11, color: 'var(--text-muted)' }}>#144# or Max it push</small>
            </div>
          </button>
        </div>

        <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 7 }}>
          <Smartphone size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Mobile Money Phone Number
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
            padding: '14px 0',
            marginTop: 16,
            borderTop: '1px solid var(--border)',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Total due</span>
          <strong style={{ fontFamily: 'var(--serif)', fontSize: 24, color: 'var(--gold-bright)' }}>
            {fmt(amount)} <small style={{ fontFamily: 'var(--sans)', fontSize: 12 }}>FCFA</small>
          </strong>
        </div>

        <button
          className="btn btn-gold"
          style={{ width: '100%', marginTop: 18 }}
          disabled={processing || done || !phone.trim()}
          onClick={handleConfirm}
        >
          {done ? (
            <>
              <Check size={16} /> Payment Confirmed
            </>
          ) : processing ? (
            <>Sending {provider === 'wave' ? 'Wave' : 'Orange Money'} prompt…</>
          ) : (
            <>
              Pay {fmt(amount)} FCFA with {provider === 'wave' ? 'Wave' : 'Orange Money'}
            </>
          )}
        </button>

        <p style={{ margin: '12px 0 0', textAlign: 'center', fontSize: 11, color: 'var(--text-muted)' }}>
          Interactive checkout preview · simulated confirmation, no real charge made.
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
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Official trailer">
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
              <Sparkles size={11} /> OFFICIAL TRAILER · {drama.trailerDuration}
            </span>
            <button className="modal-close" style={{ position: 'static' }} onClick={onClose} aria-label="Close trailer">
              <X size={16} />
            </button>
          </div>

          <button
            className="player-center-btn"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause trailer' : 'Play trailer'}
          >
            {playing ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" style={{ marginLeft: 3 }} />}
          </button>

          <div className="player-cue-caption">“{drama.trailerTagline}”</div>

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
                <button className="player-icon-btn" onClick={() => setPlaying((p) => !p)} aria-label="Play or pause">
                  {playing ? <Pause size={15} /> : <Play size={15} />}
                </button>
                <button className="player-icon-btn" onClick={() => setMuted((m) => !m)} aria-label="Mute">
                  {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                </button>
                <span className="player-time">
                  <DramaTitle drama={drama} /> · Trailer
                </span>
              </div>
              <button className="btn btn-gold btn-sm" onClick={() => onWatchEpisodeOne(drama)}>
                <Play size={13} fill="currentColor" /> Watch Episode 1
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
    <div className="search-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Search AUREA">
      <div className="search-panel" onClick={(e) => e.stopPropagation()}>
        <div className="search-input-bar">
          <Search size={19} style={{ color: 'var(--gold)' }} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search video dramas, serialized stories, actors, genres…"
          />
          <button className="icon-btn" onClick={onClose} aria-label="Close search">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, padding: '12px 20px 0' }}>
          {(['all', 'dramas', 'stories'] as const).map((tab) => (
            <button
              key={tab}
              className={`chip-btn ${scope === tab ? 'active' : ''}`}
              onClick={() => setScope(tab)}
            >
              {tab === 'all' ? 'All Results' : tab === 'dramas' ? 'Dramas (75%)' : 'Stories (25%)'}
            </button>
          ))}
        </div>

        <div className="search-results-body">
          {scope !== 'stories' && matchedDramas.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <span className="eyebrow" style={{ marginBottom: 8 }}>
                VIDEO DRAMAS ({matchedDramas.length})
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
                      {d.genre} · {d.episodes.length} episodes
                    </small>
                  </div>
                  <span className="pill-badge gold">Drama</span>
                </button>
              ))}
            </div>
          )}

          {scope !== 'dramas' && matchedStories.length > 0 && (
            <div>
              <span className="eyebrow" style={{ marginBottom: 8 }}>
                WRITTEN STORIES ({matchedStories.length})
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
                      by {s.author} · {s.chapters.length} chapters
                    </small>
                  </div>
                  <span className="pill-badge">
                    <BookOpen size={10} /> Story
                  </span>
                </button>
              ))}
            </div>
          )}

          {matchedDramas.length === 0 && matchedStories.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '26px 0' }}>
              No dramas or stories matched “{query}”.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
