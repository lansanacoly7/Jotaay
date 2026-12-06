import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  Calendar,
  Check,
  Layers,
  LockKeyhole,
  MonitorSmartphone,
  Pause,
  Play,
  Search,
  Tv,
  Volume2,
  VolumeX,
  Wallet,
  X,
} from 'lucide-react'
import { dramas, stories, subscriptionPlans, type Drama, type Story } from '../data'
import type { CheckoutIntent, PaymentProvider, UnlockTarget } from '../types'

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
  const [selectedChoice, setSelectedChoice] = useState<'single' | 'monthly'>('single')

  useEffect(() => {
    if (!target) return
    const price = target.kind === 'episode' ? target.episode.price : target.chapter.price
    setSelectedChoice(coins >= price ? 'single' : 'monthly')
  }, [target, coins])

  if (!target) return null

  const isEpisode = target.kind === 'episode'
  const price = isEpisode ? target.episode.price : target.chapter.price
  const enoughCoins = coins >= price
  const itemHeading = isEpisode
    ? `Épisode ${target.episode.number} : ${target.episode.title}`
    : `Chapitre ${target.chapter.number} : ${target.chapter.title}`
  const monthlyPlan = subscriptionPlans[0]

  const handleConfirm = () => {
    if (selectedChoice === 'monthly') {
      onChooseMonthlyPass()
      return
    }
    if (enoughCoins) {
      onUnlockWithCoins(target)
    } else {
      onOpenTopUp()
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Accès premium">
      <div className="ivory-modal" onClick={(e) => e.stopPropagation()}>
        <button className="ivory-modal-close" onClick={onClose} aria-label="Fermer">
          <X size={20} />
        </button>

        <span className="kicker" style={{ color: '#8d6815', letterSpacing: '0.12em' }}>
          ACCÈS PREMIUM
        </span>

        <h2
          style={{
            fontFamily: 'var(--serif)',
            fontSize: 29,
            lineHeight: 1.15,
            margin: '8px 0 6px',
            color: 'var(--ivory-ink)',
          }}
        >
          {itemHeading}
        </h2>
        <p style={{ margin: 0, fontSize: 13.5, color: '#564744' }}>
          {isEpisode
            ? 'Cet épisode est réservé aux membres premium.'
            : 'Ce chapitre est réservé aux membres premium.'}
        </p>

        <div className="ivory-wallet-box">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 500 }}>
            <Wallet size={18} style={{ color: '#8d6815' }} />
            Votre portefeuille
          </span>
          <strong style={{ color: '#8d6815', fontSize: 16 }}>
            {coins} crédits
          </strong>
        </div>

        <button
          type="button"
          className={`ivory-option-burgundy ${selectedChoice === 'single' ? 'is-selected' : ''}`}
          onClick={() => setSelectedChoice('single')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15.5, fontWeight: 700 }}>
            <Play size={15} fill="currentColor" />
            <span>
              {enoughCoins
                ? `Débloquer ${isEpisode ? 'cet épisode' : 'ce chapitre'} · ${price} crédits`
                : `Recharger mes crédits (${price} requis)`}
            </span>
          </div>
          <small style={{ display: 'block', marginTop: 4, opacity: 0.9, fontSize: 12.5 }}>
            {enoughCoins
              ? `Accédez immédiatement à ${isEpisode ? `l’épisode ${target.episode.number}` : `au chapitre ${target.chapter.number}`}.`
              : `Votre solde actuel est de ${coins} crédits. Rechargez avec Wave ou Orange Money.`}
          </small>
        </button>

        <button
          type="button"
          className={`ivory-option-coral ${selectedChoice === 'monthly' ? 'is-selected' : ''}`}
          onClick={() => setSelectedChoice('monthly')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15.5, fontWeight: 700 }}>
            <Calendar size={16} />
            <span>Accès mensuel · {fmt(monthlyPlan.price)} FCFA</span>
          </div>
          <small style={{ display: 'block', marginTop: 4, opacity: 0.95, fontSize: 12.5 }}>
            Profitez de tous les épisodes de la série et de nos autres drames, sans limite pendant 1 mois.
          </small>
        </button>

        <div className="ivory-perks">
          <div>
            <Tv size={16} style={{ color: '#8d6815', marginBottom: 4 }} />
            <div>Accès à plus de séries et drames</div>
          </div>
          <div>
            <Layers size={16} style={{ color: '#8d6815', marginBottom: 4 }} />
            <div>De nouveaux épisodes régulièrement</div>
          </div>
          <div>
            <MonitorSmartphone size={16} style={{ color: '#8d6815', marginBottom: 4 }} />
            <div>Sur tous vos appareils</div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-burgundy"
          style={{ width: '100%', height: 48, borderRadius: 'var(--radius-sm)', fontSize: 15 }}
          onClick={handleConfirm}
        >
          <Check size={16} />
          {selectedChoice === 'monthly'
            ? 'Confirmer l’accès mensuel'
            : enoughCoins
              ? 'Confirmer mon choix'
              : 'Recharger mon portefeuille'}
        </button>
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
  const [phoneDigits, setPhoneDigits] = useState('77 123 45 67')
  const [processing, setProcessing] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    setProcessing(false)
    setDone(false)
  }, [intent])

  if (!intent) return null

  const amount = intent.kind === 'pack' ? intent.pack.price : intent.plan.price
  const heading =
    intent.kind === 'pack' ? 'Recharger votre portefeuille' : 'Finaliser votre abonnement'
  const itemTitle =
    intent.kind === 'pack'
      ? `${intent.pack.coins} crédits JOTAAY`
      : intent.plan.name
  const itemSub =
    intent.kind === 'pack'
      ? `${intent.pack.label}${intent.pack.bonus ? ` · ${intent.pack.bonus}` : ''}`
      : 'Streaming illimité · Séries et fictions'

  const handleConfirm = () => {
    if (!phoneDigits.trim()) return
    setProcessing(true)
    window.setTimeout(() => {
      setProcessing(false)
      setDone(true)
      window.setTimeout(() => {
        onComplete(intent, provider, `+221 ${phoneDigits.trim()}`)
      }, 650)
    }, 850)
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Paiement Mobile Money">
      <div className="checkout-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="checkout-modal-head">
          <button type="button" className="checkout-back-btn" onClick={onClose}>
            <ArrowLeft size={16} /> Retour
          </button>
          <span className="brand" style={{ fontSize: 16 }}>
            JOTAAY
          </span>
          <span style={{ width: 58 }} />
        </div>

        <div className="stepper-row">
          <div className="step-node">
            <span className="step-circle done">
              <Check size={14} />
            </span>
            <span>Compte</span>
          </div>
          <div className="step-node">
            <span className={`step-circle ${done ? 'done' : 'current'}`}>
              {done ? <Check size={14} /> : '2'}
            </span>
            <span style={{ color: 'var(--ivory)' }}>Paiement</span>
          </div>
          <div className="step-node">
            <span className={`step-circle ${done ? 'current' : ''}`}>3</span>
            <span style={{ color: done ? 'var(--ivory)' : undefined }}>Confirmation</span>
          </div>
        </div>

        <h2 style={{ fontFamily: 'var(--sans)', fontWeight: 700, fontSize: 25, margin: '0 0 6px', color: 'var(--ivory)' }}>
          {heading}
        </h2>
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          Accédez aux meilleures séries, drames et fictions ouest-africaines sur JOTAAY.
        </p>

        <div className="ivory-summary-box">
          <div>
            <strong style={{ display: 'block', fontSize: 16 }}>{itemTitle}</strong>
            <small style={{ fontSize: 12.5, color: '#5b4b48' }}>{itemSub}</small>
          </div>
          <strong style={{ fontSize: 20, color: '#8d6815', whiteSpace: 'nowrap' }}>
            {fmt(amount)} FCFA
          </strong>
        </div>

        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Mode de paiement</div>

        <button
          type="button"
          className={`payment-method-card ${provider === 'wave' ? 'selected' : ''}`}
          onClick={() => setProvider('wave')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span className="wave-badge">wave</span>
            <strong style={{ fontSize: 15 }}>Wave</strong>
          </div>
          <span className={`payment-radio ${provider === 'wave' ? 'selected' : ''}`} />
        </button>

        <button
          type="button"
          className={`payment-method-card ${provider === 'orange' ? 'selected' : ''}`}
          onClick={() => setProvider('orange')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span className="om-badge">
              Orange
              <br />
              Money
            </span>
            <strong style={{ fontSize: 15 }}>Orange Money</strong>
          </div>
          <span className={`payment-radio ${provider === 'orange' ? 'selected' : ''}`} />
        </button>

        <label
          htmlFor="checkout-phone-input"
          style={{ display: 'block', fontSize: 13.5, fontWeight: 600, marginTop: 18 }}
        >
          Numéro de téléphone (Sénégal)
        </label>
        <div className="phone-ivory-group">
          <span style={{ fontWeight: 700, paddingRight: 12, borderRight: '1px solid rgba(27,20,20,0.18)' }}>
            +221
          </span>
          <input
            id="checkout-phone-input"
            type="tel"
            value={phoneDigits}
            onChange={(e) => setPhoneDigits(e.target.value)}
            placeholder="77 123 45 67"
          />
        </div>

        <div className="security-banner-burgundy">
          <LockKeyhole size={17} style={{ color: 'var(--coral)', flexShrink: 0 }} />
          <span>
            Vous allez autoriser un paiement sécurisé via {provider === 'wave' ? 'Wave' : 'Orange Money'}. Aucun
            montant supplémentaire ne sera prélevé.
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
            fontSize: 16,
          }}
        >
          <span style={{ color: 'var(--text-secondary)' }}>Total à payer</span>
          <strong style={{ fontSize: 20, color: 'var(--ivory)' }}>{fmt(amount)} FCFA</strong>
        </div>

        <button
          type="button"
          className="btn btn-coral"
          style={{ width: '100%', height: 48, borderRadius: 'var(--radius-sm)', fontSize: 15 }}
          disabled={processing || done || !phoneDigits.trim()}
          onClick={handleConfirm}
        >
          {done ? (
            <>
              <Check size={16} /> Paiement confirmé
            </>
          ) : processing ? (
            <>Autorisation {provider === 'wave' ? 'Wave' : 'Orange Money'} en cours…</>
          ) : (
            'Confirmer le paiement'
          )}
        </button>

        <button type="button" className="checkout-cancel-link" onClick={onClose}>
          Annuler ou obtenir de l’aide
        </button>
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
  const [pct, setPct] = useState(12)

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
      <div className="trailer-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="player-stage" style={{ border: 0, borderRadius: 'var(--radius)' }}>
          <div
            className={`player-visual ${playing ? 'is-playing' : ''}`}
            style={{ backgroundImage: `url("${drama.banner}")` }}
          />
          <div className="player-vignette" />

          <div className="player-hud-top">
            <span className="badge-pill burgundy">
              BANDE-ANNONCE · {drama.trailerDuration}
            </span>
            <button className="icon-btn" style={{ background: 'rgba(12,10,10,0.72)' }} onClick={onClose} aria-label="Fermer">
              <X size={16} />
            </button>
          </div>

          <button
            className="player-center-btn"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Mettre en pause' : 'Lire'}
          >
            {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" style={{ marginLeft: 3 }} />}
          </button>

          <div className="player-subtitle">« {drama.trailerTagline} »</div>

          <div className="player-controls-bar" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
            <div
              className="player-scrubber"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                setPct(Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)))
              }}
            >
              <div className="player-scrubber-fill" style={{ width: `${pct}%` }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button className="player-icon-btn" onClick={() => setPlaying((p) => !p)} aria-label="Lecture / Pause">
                  {playing ? <Pause size={15} /> : <Play size={15} />}
                </button>
                <button className="player-icon-btn" onClick={() => setMuted((m) => !m)} aria-label="Son">
                  {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                </button>
                <span className="player-time">
                  {drama.title} · Bande-annonce
                </span>
              </div>
              <button className="btn btn-coral btn-sm" onClick={() => onWatchEpisodeOne(drama)}>
                <Play size={12} fill="currentColor" /> Regarder l’épisode 1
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
      `${d.title} ${d.genre} ${d.country} ${d.synopsis} ${d.cast.join(' ')}`.toLowerCase().includes(q)
    )
  }, [query])

  const matchedStories = useMemo(() => {
    const q = query.trim().toLowerCase()
    return stories.filter((s) => `${s.title} ${s.author} ${s.genre} ${s.synopsis}`.toLowerCase().includes(q))
  }, [query])

  if (!open) return null

  return (
    <div className="search-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Rechercher sur JOTAAY">
      <div className="search-panel" onClick={(e) => e.stopPropagation()}>
        <div className="search-input-bar">
          <Search size={17} style={{ color: 'var(--coral)' }} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une série, une histoire, un acteur…"
          />
          <button className="icon-btn" onClick={onClose} aria-label="Fermer la recherche">
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, padding: '14px 20px 0' }}>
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
              <span className="kicker" style={{ marginBottom: 10 }}>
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
                      {d.title}
                    </strong>
                    <small style={{ color: 'var(--text-muted)' }}>
                      {d.genre} · {d.episodes.length} épisodes · {d.country}
                    </small>
                  </div>
                  <span className="badge-pill outline">Série</span>
                </button>
              ))}
            </div>
          )}

          {scope !== 'dramas' && matchedStories.length > 0 && (
            <div>
              <span className="kicker" style={{ marginBottom: 10 }}>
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
                  <img src={s.cover} alt={s.title} style={{ width: 44, height: 60 }} />
                  <div style={{ flex: 1 }}>
                    <strong style={{ display: 'block', fontFamily: 'var(--serif)', fontSize: 16 }}>{s.title}</strong>
                    <small style={{ color: 'var(--text-muted)' }}>
                      par {s.author} · {s.totalChaptersLabel} chapitres
                    </small>
                  </div>
                  <span className="badge-pill outline">Histoire</span>
                </button>
              ))}
            </div>
          )}

          {matchedDramas.length === 0 && matchedStories.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '26px 0' }}>
              Aucun résultat pour « {query} ».
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
