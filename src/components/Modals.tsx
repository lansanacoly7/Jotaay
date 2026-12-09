import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  Calendar,
  Check,
  Layers,
  LockKeyhole,
  LogIn,
  MonitorSmartphone,
  Pause,
  Play,
  Search,
  Tv,
  UserPlus,
  Volume2,
  VolumeX,
  Wallet,
  X,
} from 'lucide-react'
import { dramas, stories, subscriptionPlans, type Drama, type Story } from '../data'
import type { CheckoutIntent, PaymentProvider, UnlockTarget } from '../types'
import { useAuth, type RegisterPayload } from '../lib/auth'
import { getErrorMessage } from '../lib/api'

const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n)

export function UnlockModal({
  target,
  coins,
  isAuthenticated,
  loading = false,
  error = null,
  onClose,
  onUnlockWithCoins,
  onOpenTopUp,
  onChooseMonthlyPass,
}: {
  target: UnlockTarget | null
  coins: number
  isAuthenticated: boolean
  loading?: boolean
  error?: string | null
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
    ? `Ã‰pisode ${target.episode.number} : ${target.episode.title}`
    : `Chapitre ${target.chapter.number} : ${target.chapter.title}`
  const monthlyPlan = subscriptionPlans[0]

  const handleConfirm = () => {
    if (loading) return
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
    <div className="modal-backdrop" onClick={loading ? undefined : onClose} role="dialog" aria-modal="true" aria-label="AccÃ¨s premium">
      <div className="ivory-modal" onClick={(e) => e.stopPropagation()}>
        <button className="ivory-modal-close" onClick={onClose} aria-label="Fermer" disabled={loading}>
          <X size={20} />
        </button>

        <span className="kicker" style={{ color: '#8d6815', letterSpacing: '0.12em' }}>
          ACCÃˆS PREMIUM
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
            ? "Cet Ã©pisode est rÃ©servÃ© aux membres premium."
            : "Ce chapitre est rÃ©servÃ© aux membres premium."}
        </p>

        {!isAuthenticated && (
          <div className="auth-error" style={{ marginTop: 14 }}>
            Connectez-vous pour dÃ©bloquer ce contenu et utiliser votre portefeuille.
          </div>
        )}

        {error && (
          <div className="auth-error" role="alert" style={{ marginTop: 14 }}>
            {error}
          </div>
        )}

        <div className="ivory-wallet-box">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 500 }}>
            <Wallet size={18} style={{ color: '#8d6815' }} />
            Votre portefeuille
          </span>
          <strong style={{ color: enoughCoins ? '#8d6815' : '#a23b2f', fontSize: 16 }}>
            {coins} crÃ©dits
          </strong>
        </div>

        <button
          type="button"
          className={`ivory-option-burgundy ${selectedChoice === 'single' ? 'is-selected' : ''}`}
          onClick={() => setSelectedChoice('single')}
          disabled={loading}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15.5, fontWeight: 700 }}>
            <Play size={15} fill="currentColor" />
            <span>
              {enoughCoins
                ? `DÃ©bloquer ${isEpisode ? 'cet Ã©pisode' : 'ce chapitre'} Â· ${price} crÃ©dits`
                : `Solde insuffisant (${coins} / ${price} crÃ©dits)`}
            </span>
          </div>
          <small style={{ display: 'block', marginTop: 4, opacity: 0.9, fontSize: 12.5 }}>
            {enoughCoins
              ? `AccÃ©dez immÃ©diatement ${isEpisode ? `Ã  l'Ã©pisode ${target.episode.number}` : `au chapitre ${target.chapter.number}`}.`
              : `Il vous manque ${Math.max(0, price - coins)} crÃ©dits. Rechargez via Wave ou Orange Money, puis le dÃ©blocage reprendra automatiquement.`}
          </small>
        </button>

        <button
          type="button"
          className={`ivory-option-coral ${selectedChoice === 'monthly' ? 'is-selected' : ''}`}
          onClick={() => setSelectedChoice('monthly')}
          disabled={loading}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15.5, fontWeight: 700 }}>
            <Calendar size={16} />
            <span>AccÃ¨s mensuel Â· {fmt(monthlyPlan.price)} FCFA</span>
          </div>
          <small style={{ display: 'block', marginTop: 4, opacity: 0.95, fontSize: 12.5 }}>
            Profitez de tous les Ã©pisodes de la sÃ©rie et de nos autres drames, sans limite pendant 1 mois.
          </small>
        </button>

        <div className="ivory-perks">
          <div>
            <Tv size={16} style={{ color: '#8d6815', marginBottom: 4 }} />
            <div>AccÃ¨s Ã  plus de sÃ©ries et drames</div>
          </div>
          <div>
            <Layers size={16} style={{ color: '#8d6815', marginBottom: 4 }} />
            <div>De nouveaux Ã©pisodes rÃ©guliÃ¨rement</div>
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
          disabled={loading}
        >
          <Check size={16} />
          {loading
            ? 'DÃ©blocage en coursâ€¦'
            : selectedChoice === 'monthly'
              ? "Choisir l'accÃ¨s mensuel"
              : enoughCoins
                ? 'Confirmer le dÃ©blocage'
                : 'Recharger mon portefeuille'}
        </button>
      </div>
    </div>
  )
}

export function CheckoutModal({
  intent,
  onClose,
  onConfirm,
}: {
  intent: CheckoutIntent | null
  onClose: () => void
  onConfirm: (intent: CheckoutIntent, provider: PaymentProvider, phone: string) => Promise<void> | void
}) {
  const [provider, setProvider] = useState<PaymentProvider>('wave')
  const [phoneDigits, setPhoneDigits] = useState('77 123 45 67')
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setProcessing(false)
    setError(null)
  }, [intent])

  if (!intent) return null

  const amount = intent.kind === 'pack' ? intent.pack.price : intent.plan.price
  const heading =
    intent.kind === 'pack' ? 'Recharger votre portefeuille' : 'Finaliser votre abonnement'
  const itemTitle =
    intent.kind === 'pack'
      ? `${intent.pack.coins} crÃ©dits JOTAAY`
      : intent.plan.name
  const itemSub =
    intent.kind === 'pack'
      ? `${intent.pack.label}${intent.pack.bonus ? ` Â· ${intent.pack.bonus}` : ''}`
      : 'Streaming illimitÃ© Â· SÃ©ries et fictions'

  const handleConfirm = async () => {
    if (!phoneDigits.trim() || processing) return
    setError(null)
    setProcessing(true)
    try {
      await onConfirm(intent, provider, `+221 ${phoneDigits.trim()}`)
    } catch (err) {
      setError(getErrorMessage(err, 'Le paiement a Ã©chouÃ©. Veuillez rÃ©essayer.'))
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={processing ? undefined : onClose} role="dialog" aria-modal="true" aria-label="Paiement Mobile Money">
      <div className="checkout-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="checkout-modal-head">
          <button type="button" className="checkout-back-btn" onClick={onClose} disabled={processing}>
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
            <span className="step-circle current">2</span>
            <span style={{ color: 'var(--ivory)' }}>Paiement</span>
          </div>
          <div className="step-node">
            <span className="step-circle">3</span>
            <span>Confirmation</span>
          </div>
        </div>

        <h2 style={{ fontFamily: 'var(--sans)', fontWeight: 700, fontSize: 25, margin: '0 0 6px', color: 'var(--ivory)' }}>
          {heading}
        </h2>
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          AccÃ©dez aux meilleures sÃ©ries, drames et fictions ouest-africaines sur JOTAAY.
        </p>

        {error && <div className="auth-error" role="alert" style={{ marginTop: 14 }}>{error}</div>}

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
          disabled={processing}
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
          disabled={processing}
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
          NumÃ©ro de tÃ©lÃ©phone (SÃ©nÃ©gal)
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
            disabled={processing}
          />
        </div>

        <div className="security-banner-burgundy">
          <LockKeyhole size={17} style={{ color: 'var(--coral)', flexShrink: 0 }} />
          <span>
            Vous allez autoriser un paiement sÃ©curisÃ© via {provider === 'wave' ? 'Wave' : 'Orange Money'}. Aucun
            montant supplÃ©mentaire ne sera prÃ©levÃ©.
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
          <span style={{ color: 'var(--text-secondary)' }}>Total Ã  payer</span>
          <strong style={{ fontSize: 20, color: 'var(--ivory)' }}>{fmt(amount)} FCFA</strong>
        </div>

        <button
          type="button"
          className="btn btn-coral"
          style={{ width: '100%', height: 48, borderRadius: 'var(--radius-sm)', fontSize: 15 }}
          disabled={processing || !phoneDigits.trim()}
          onClick={handleConfirm}
        >
          {processing ? (
            <>Autorisation {provider === 'wave' ? 'Wave' : 'Orange Money'} en coursâ€¦</>
          ) : (
            'Confirmer le paiement'
          )}
        </button>

        <button type="button" className="checkout-cancel-link" onClick={onClose} disabled={processing}>
          Annuler ou obtenir de l'aide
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
              BANDE-ANNONCE Â· {drama.trailerDuration}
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

          <div className="player-subtitle">Â« {drama.trailerTagline} Â»</div>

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
                  {drama.title} Â· Bande-annonce
                </span>
              </div>
              <button className="btn btn-coral btn-sm" onClick={() => onWatchEpisodeOne(drama)}>
                <Play size={12} fill="currentColor" /> Regarder lâ€™Ã©pisode 1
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
            placeholder="Rechercher une sÃ©rie, une histoire, un acteurâ€¦"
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
              {tab === 'all' ? 'Tout' : tab === 'dramas' ? 'SÃ©ries' : 'Histoires'}
            </button>
          ))}
        </div>

        <div className="search-results-body">
          {scope !== 'stories' && matchedDramas.length > 0 && (
            <div style={{ marginBottom: 18 }}>
              <span className="kicker" style={{ marginBottom: 10 }}>
                SÃ‰RIES ({matchedDramas.length})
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
                      {d.genre} Â· {d.episodes.length} Ã©pisodes Â· {d.country}
                    </small>
                  </div>
                  <span className="badge-pill outline">SÃ©rie</span>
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
                      par {s.author} Â· {s.totalChaptersLabel} chapitres
                    </small>
                  </div>
                  <span className="badge-pill outline">Histoire</span>
                </button>
              ))}
            </div>
          )}

          {matchedDramas.length === 0 && matchedStories.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '26px 0' }}>
              Aucun rÃ©sultat pour Â« {query} Â».
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

type AuthMode = 'login' | 'register'

export function AuthModal({
  open,
  initialMode = 'login',
  onClose,
  onSuccess,
}: {
  open: boolean
  initialMode?: AuthMode
  onClose: () => void
  onSuccess?: (mode: AuthMode) => void
}) {
  const { login, register, clearAuthError } = useAuth()
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Login fields
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // Register fields
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [registerEmail, setRegisterEmail] = useState('')
  const [registerPassword, setRegisterPassword] = useState('')
  const [registerPasswordConfirm, setRegisterPasswordConfirm] = useState('')

  // Reset mode when opened with a different initialMode
  const [prevOpen, setPrevOpen] = useState(open)
  const [prevInitial, setPrevInitial] = useState(initialMode)
  if (open !== prevOpen || initialMode !== prevInitial) {
    setPrevOpen(open)
    setPrevInitial(initialMode)
    if (open) {
      setMode(initialMode)
      setError(null)
      setLoading(false)
      clearAuthError()
    }
  }

  if (!open) return null

  const switchMode = (next: AuthMode) => {
    setMode(next)
    setError(null)
    clearAuthError()
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(loginEmail.trim(), loginPassword)
      setLoginPassword('')
      onSuccess?.('login')
      onClose()
    } catch (err) {
      setError(getErrorMessage(err, 'Impossible de vous connecter. VÃ©rifiez vos identifiants.'))
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (registerPassword.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractÃ¨res.')
      return
    }
    if (registerPassword !== registerPasswordConfirm) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }
    setLoading(true)
    try {
            const payload: RegisterPayload = {
        email: registerEmail.trim(),
        password: registerPassword,
        fullName: `${firstName} `.trim() || undefined,
      }
      await register(payload)
      setRegisterPassword('')
      setRegisterPasswordConfirm('')
      onSuccess?.('register')
      onClose()
    } catch (err) {
      setError(getErrorMessage(err, "Impossible de crÃ©er le compte. VÃ©rifiez les informations saisies."))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={loading ? undefined : onClose} role="dialog" aria-modal="true" aria-label="Connexion Ã  AUREA">
      <div className="ivory-modal auth-modal" onClick={(e) => e.stopPropagation()}>
        <button className="ivory-modal-close" onClick={onClose} aria-label="Fermer" disabled={loading}>
          <X size={20} />
        </button>

        <span className="kicker" style={{ color: '#8d6815', letterSpacing: '0.12em' }}>
          ESPACE MEMBRE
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
          {mode === 'login' ? 'Bon retour sur AUREA' : 'CrÃ©er votre compte'}
        </h2>
        <p style={{ margin: 0, fontSize: 13.5, color: '#564744' }}>
          {mode === 'login'
            ? 'Connectez-vous pour retrouver vos sÃ©ries, vos histoires et votre portefeuille.'
            : 'Rejoignez AUREA pour sauvegarder vos titres et profiter du premium.'}
        </p>

        <div className="auth-tabs" role="tablist" aria-label="Authentification">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
            disabled={loading}
          >
            Connexion
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => switchMode('register')}
            disabled={loading}
          >
            CrÃ©er un compte
          </button>
        </div>

        {error && <div className="auth-error" role="alert">{error}</div>}

        {mode === 'login' ? (
          <form className="auth-form" onSubmit={handleLogin}>
            <div className="auth-field">
              <label htmlFor="auth-login-email">Adresse e-mail</label>
              <input
                id="auth-login-email"
                className="auth-input"
                type="email"
                autoComplete="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="vous@domaine.com"
                disabled={loading}
              />
            </div>
            <div className="auth-field">
              <label htmlFor="auth-login-password">Mot de passe</label>
              <input
                id="auth-login-password"
                className="auth-input"
                type="password"
                autoComplete="current-password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Votre mot de passe"
                disabled={loading}
              />
            </div>
            <button type="submit" className="btn btn-burgundy auth-submit" disabled={loading}>
              <LogIn size={16} />
              {loading ? 'Connexion en coursâ€¦' : 'Se connecter'}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleRegister}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="auth-field">
                <label htmlFor="auth-reg-first">PrÃ©nom</label>
                <input
                  id="auth-reg-first"
                  className="auth-input"
                  type="text"
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="AÃ¯ssatou"
                  disabled={loading}
                />
              </div>
              <div className="auth-field">
                <label htmlFor="auth-reg-last">Nom</label>
                <input
                  id="auth-reg-last"
                  className="auth-input"
                  type="text"
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="KonÃ©"
                  disabled={loading}
                />
              </div>
            </div>
            <div className="auth-field">
              <label htmlFor="auth-reg-email">Adresse e-mail</label>
              <input
                id="auth-reg-email"
                className="auth-input"
                type="email"
                autoComplete="email"
                required
                value={registerEmail}
                onChange={(e) => setRegisterEmail(e.target.value)}
                placeholder="vous@domaine.com"
                disabled={loading}
              />
            </div>
            <div className="auth-field">
              <label htmlFor="auth-reg-password">Mot de passe</label>
              <input
                id="auth-reg-password"
                className="auth-input"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={registerPassword}
                onChange={(e) => setRegisterPassword(e.target.value)}
                placeholder="Au moins 8 caractÃ¨res"
                disabled={loading}
              />
            </div>
            <div className="auth-field">
              <label htmlFor="auth-reg-password-confirm">Confirmer le mot de passe</label>
              <input
                id="auth-reg-password-confirm"
                className="auth-input"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={registerPasswordConfirm}
                onChange={(e) => setRegisterPasswordConfirm(e.target.value)}
                placeholder="RÃ©pÃ©tez le mot de passe"
                disabled={loading}
              />
            </div>
            <button type="submit" className="btn btn-burgundy auth-submit" disabled={loading}>
              <UserPlus size={16} />
              {loading ? 'CrÃ©ation du compteâ€¦' : 'CrÃ©er mon compte'}
            </button>
          </form>
        )}

        <p className="auth-switch">
          {mode === 'login' ? (
            <>
              Pas encore de compte ?{' '}
              <button type="button" onClick={() => switchMode('register')} disabled={loading}>
                CrÃ©er un compte
              </button>
            </>
          ) : (
            <>
              DÃ©jÃ  membre ?{' '}
              <button type="button" onClick={() => switchMode('login')} disabled={loading}>
                Se connecter
              </button>
            </>
          )}
        </p>

        <p className="auth-note">
          Vos donnÃ©es sont utilisÃ©es uniquement pour votre compte AUREA.
        </p>
      </div>
    </div>
  )
}


