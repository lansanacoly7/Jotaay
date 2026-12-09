import { useState } from 'react'
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Calendar,
  Check,
  ChevronRight,
  Clapperboard,
  Coins,
  CreditCard,
  Crown,
  Globe,
  LogOut,
  Play,
  ShieldCheck,
} from 'lucide-react'
import { EmptyPanel, ErrorPanel, LoadingPanel, SkeletonBlock } from '../components/States'
import {
  ARTWORK,
  coinPacks as fallbackCoinPacks,
  dramas,
  stories,
  subscriptionPlans as fallbackPlans,
  videoQualities,
  type CoinPack,
  type Drama,
  type Episode,
  type Story,
  type SubscriptionPlan,
  type VideoQuality,
} from '../data'
import type {
  CheckoutIntent,
  ReadProgress,
  Transaction,
  UserPreferences,
  WatchProgress,
} from '../types'
import { useAuth, getUserDisplayName, getUserInitials } from '../lib/auth'

const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n)

export function PremiumWalletPage({
  coins,
  hasPass,
  transactions,
  packs = fallbackCoinPacks,
  plans = fallbackPlans,
  isAuthenticated = true,
  isLoading = false,
  error = null,
  onRetry,
  onOpenAuth,
  onStartCheckout,
}: {
  coins: number
  hasPass: boolean
  transactions: Transaction[]
  packs?: CoinPack[]
  plans?: SubscriptionPlan[]
  isAuthenticated?: boolean
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
  onOpenAuth?: (mode?: 'login' | 'register') => void
  onStartCheckout: (intent: CheckoutIntent) => void
}) {
  const scrollToPacks = () => {
    document.getElementById('wallet-packs')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const handleRechargeCta = () => {
    if (!isAuthenticated) {
      onOpenAuth?.('login')
      return
    }
    scrollToPacks()
  }

  return (
    <main className="page-container">
      <div className="page-header">
        <span className="eyebrow eyebrow-rule">PREMIUM &amp; PORTEFEUILLE</span>
        <h1>
          Regardez et lisez <em>sans limites.</em>
        </h1>
        <p>
          Abonnez-vous à l’accès mensuel JOTAAY ou rechargez vos crédits via Wave et Orange Money.
        </p>
      </div>

      {!isAuthenticated ? (
        <div className="auth-cta-panel">
          <div>
            <strong>Connectez-vous pour gérer votre portefeuille</strong>
            <p>
              Créez un compte ou connectez-vous pour recharger vos crédits, suivre vos transactions et retrouver vos
              déblocages sur tous vos appareils.
            </p>
          </div>
          <div className="auth-cta-actions">
            <button className="btn btn-coral btn-sm" onClick={() => onOpenAuth?.('login')}>
              Se connecter
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => onOpenAuth?.('register')}>
              Créer un compte
            </button>
          </div>
        </div>
      ) : null}

      {isLoading ? (
        <section className="wallet-hero-card" aria-busy="true">
          <div style={{ display: 'grid', gap: 12, width: '100%' }}>
            <SkeletonBlock width={140} height={12} />
            <SkeletonBlock width={260} height={38} />
            <SkeletonBlock width={340} height={14} />
          </div>
        </section>
      ) : error ? (
        <section style={{ marginBottom: 34 }}>
          <ErrorPanel
            title="Portefeuille indisponible"
            message={error}
            onRetry={onRetry}
            retryLabel="Réessayer"
          />
        </section>
      ) : (
        <section className="wallet-hero-card">
          <div>
            <span className="eyebrow">MON PORTEFEUILLE</span>
            <div className="wallet-balance-num">
              {fmt(coins)} <span>crédits disponibles</span>
            </div>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
              Formule actuelle :{' '}
              <strong style={{ color: hasPass ? 'var(--coral)' : 'var(--ivory)' }}>
                {hasPass ? 'Membre Premium (Accès intégral)' : 'Accès libre · À l’épisode ou Abonnement'}
              </strong>
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="provider-chip">
                <i className="provider-dot wave" /> Wave
              </span>
              <span className="provider-chip">
                <i className="provider-dot orange" /> Orange Money
              </span>
            </div>
            <small style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Paiement sécurisé en FCFA · Sans frais supplémentaires
            </small>
          </div>
        </section>
      )}

      <section style={{ marginBottom: 56 }}>
        <div className="section-head">
          <h2>Abonnements</h2>
        </div>

        <div className="plans-grid">
          {plans.map((plan) => (
            <article key={plan.id} className={`plan-card ${plan.badge ? 'recommended' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="eyebrow">{plan.name}</span>
                {(plan.badge || plan.savings) && (
                  <span className="badge-pill burgundy">{plan.badge || plan.savings}</span>
                )}
              </div>

              <div className="plan-price">
                {fmt(plan.price)} FCFA <small>/ {plan.period}</small>
              </div>

              <ul className="plan-perks">
                {plan.perks.map((perk) => (
                  <li key={perk}>
                    <Check size={14} /> <span>{perk}</span>
                  </li>
                ))}
              </ul>

              <button
                className={`btn ${plan.badge ? 'btn-coral' : 'btn-outline-accent'}`}
                style={{ marginTop: 'auto' }}
                disabled={hasPass}
                onClick={() => onStartCheckout({ kind: 'subscription', plan })}
              >
                {hasPass ? (
                  <>
                    <Check size={14} /> Actif sur votre compte
                  </>
                ) : (
                  <>
                    S’abonner avec Wave / Orange Money <ArrowRight size={14} />
                  </>
                )}
              </button>
            </article>
          ))}
        </div>
      </section>

      <section id="wallet-packs" style={{ marginBottom: 56 }}>
        <div className="section-head">
          <h2>Recharges de crédits</h2>
        </div>

        <div className="packs-grid">
          {packs.map((pack) => (
            <article key={pack.id} className={`pack-card ${pack.popular ? 'popular' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>{pack.label}</span>
                {pack.popular && <span className="badge-pill coral">Populaire</span>}
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
                <Coins size={18} style={{ color: 'var(--coral)' }} />
                <strong style={{ fontFamily: 'var(--serif)', fontSize: 30 }}>{pack.coins}</strong>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>crédits</span>
              </div>

              <span style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 14 }}>
                {pack.bonus || 'Crédit immédiat'}
              </span>

              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>{fmt(pack.price)} FCFA</div>

              <button
                className={`btn btn-sm ${pack.popular ? 'btn-coral' : 'btn-ghost'}`}
                style={{ marginTop: 'auto', width: '100%' }}
                onClick={() => onStartCheckout({ kind: 'pack', pack })}
              >
                Choisir <ArrowRight size={13} />
              </button>
            </article>
          ))}
        </div>
      </section>

      <section>
        <div className="section-head">
          <h2>Historique des transactions</h2>
        </div>

        {isLoading ? (
          <div style={{ display: 'grid', gap: 10 }} aria-busy="true">
            {[0, 1, 2].map((row) => (
              <div key={row} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '15px 6px' }}>
                <SkeletonBlock width={34} height={34} radius="50%" />
                <div style={{ display: 'grid', gap: 8, flex: 1 }}>
                  <SkeletonBlock width="38%" height={14} />
                  <SkeletonBlock width="62%" height={11} />
                </div>
                <SkeletonBlock width={82} height={14} />
              </div>
            ))}
          </div>
        ) : error ? (
          <ErrorPanel
            title="Historique indisponible"
            message={error}
            onRetry={onRetry}
            retryLabel="Réessayer"
          />
        ) : transactions.length === 0 ? (
          <EmptyPanel
            icon={<Coins size={22} />}
            title="Aucune transaction pour le moment"
            message={
              isAuthenticated
                ? 'Vos recharges et vos achats apparaîtront ici dès votre première transaction.'
                : 'Connectez-vous pour retrouver l’historique de vos recharges et de vos achats.'
            }
            actions={
              <button className="btn btn-coral btn-sm" onClick={handleRechargeCta}>
                {isAuthenticated ? 'Recharger mon portefeuille' : 'Se connecter'}
                <ArrowRight size={13} />
              </button>
            }
          />
        ) : (
          <div>
            {transactions.map((tx) => (
              <div
                key={tx.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '15px 6px',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      background: tx.kind === 'debit' ? 'rgba(255,255,255,0.05)' : 'var(--burgundy-soft)',
                      color: tx.kind === 'debit' ? 'var(--text-secondary)' : 'var(--coral)',
                    }}
                  >
                    <Coins size={15} />
                  </span>
                  <div>
                    <strong style={{ display: 'block', fontSize: 14 }}>{tx.title}</strong>
                    <small style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {tx.detail} · {tx.date}
                    </small>
                  </div>
                </div>
                <strong style={{ fontSize: 13.5, color: tx.kind === 'debit' ? 'var(--text-secondary)' : 'var(--ivory)' }}>
                  {tx.amountLabel}
                </strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export function LibraryPage({
  coins,
  hasPass,
  savedDramas,
  savedStories,
  unlockedIds,
  watchProgress,
  readProgress,
  isAuthenticated = true,
  isLoading = false,
  error = null,
  onRetry,
  onOpenAuth,
  onOpenDrama,
  onWatchEpisode,
  onOpenStory,
  onContinueReading,
  onNotify,
  go,
}: {
  coins: number
  hasPass: boolean
  savedDramas: string[]
  savedStories: string[]
  unlockedIds: string[]
  watchProgress: WatchProgress | null
  readProgress: ReadProgress | null
  isAuthenticated?: boolean
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
  onOpenAuth?: (mode?: 'login' | 'register') => void
  onToggleSaveDrama: (id: string) => void
  onOpenDrama: (d: Drama) => void
  onWatchEpisode: (d: Drama, ep?: Episode) => void
  onOpenStory: (s: Story) => void
  onContinueReading: (s: Story, chapterId: string) => void
  onNotify?: (msg: string) => void
  go: (path: string) => void
}) {
  const [tab, setTab] = useState<'all' | 'dramas' | 'stories' | 'unlocked'>('all')
  const myDramas = dramas.filter((d) => savedDramas.includes(d.id))
  const myStories = stories.filter((s) => savedStories.includes(s.id))
  const resumeDrama = watchProgress ? dramas.find((d) => d.id === watchProgress.dramaId) : undefined
  const resumeEp =
    resumeDrama && watchProgress
      ? resumeDrama.episodes.find((e) => e.id === watchProgress.episodeId) || resumeDrama.episodes[0]
      : undefined
  const resumeStory = readProgress ? stories.find((s) => s.id === readProgress.storyId) : undefined
  const resumeCh =
    resumeStory && readProgress
      ? resumeStory.chapters.find((c) => c.id === readProgress.chapterId) || resumeStory.chapters[0]
      : undefined
  const hasResume = Boolean((resumeDrama && resumeEp) || (resumeStory && resumeCh))
  const watchPct = Math.round(watchProgress?.percent ?? 0)
  const readPct = Math.round(readProgress?.percent ?? 0)

  const combinedSaved = [
    ...(tab === 'all' || tab === 'dramas'
      ? myDramas.map((d) => ({
          id: d.id,
          kind: 'DRAME' as const,
          title: d.title,
          image: d.image,
          pct: watchProgress?.dramaId === d.id ? Math.round(watchProgress.percent) : 0,
          onClick: () => onOpenDrama(d),
        }))
      : []),
    ...(tab === 'all' || tab === 'stories'
      ? myStories.map((s) => ({
          id: s.id,
          kind: 'RÉCIT' as const,
          title: s.title,
          image: s.cover,
          pct: readProgress?.storyId === s.id ? Math.round(readProgress.percent) : 0,
          onClick: () => onOpenStory(s),
        }))
      : []),
  ]

  const exploreDramas = (
    <button className="btn btn-coral btn-sm" onClick={() => go('dramas')}>
      Explorer les dramas <ArrowRight size={13} />
    </button>
  )
  const discoverStories = (
    <button className="btn btn-ghost btn-sm" onClick={() => go('stories')}>
      Découvrir les histoires <ArrowRight size={13} />
    </button>
  )

  return (
    <main className="library-split-layout">
      {/* Screen 9 Left Main Column */}
      <div>
        <div style={{ marginBottom: 26 }}>
          <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(34px, 3.8vw, 44px)', margin: '0 0 6px', color: 'var(--ivory)' }}>
            Ma bibliothèque
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
            Mes visionnages, mes lectures et mon compte
          </p>
        </div>

        {!isAuthenticated ? (
          <div className="auth-cta-panel">
            <div>
              <strong>Connectez-vous pour synchroniser votre bibliothèque</strong>
              <p>
                Retrouvez vos séries et histoires favorites, vos progressions et vos contenus débloqués sur tous vos
                appareils.
              </p>
            </div>
            <div className="auth-cta-actions">
              <button className="btn btn-coral btn-sm" onClick={() => onOpenAuth?.('login')}>
                Se connecter
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => onOpenAuth?.('register')}>
                Créer un compte
              </button>
            </div>
          </div>
        ) : null}

        {error && !isLoading ? (
          <div style={{ marginBottom: 26 }}>
            <ErrorPanel
              title="Bibliothèque indisponible"
              message={error}
              onRetry={onRetry}
              retryLabel="Réessayer"
            />
          </div>
        ) : null}

        <section style={{ marginBottom: 38 }}>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 22, margin: '0 0 14px', color: 'var(--ivory)' }}>
            Reprendre
          </h2>

          {isLoading ? (
            <div className="resume-duo-grid" aria-busy="true">
              {[0, 1].map((card) => (
                <span
                  key={card}
                  className="skeleton-block"
                  style={{ display: 'block', minHeight: 210, borderRadius: 'var(--radius)' }}
                />
              ))}
            </div>
          ) : !hasResume ? (
            <EmptyPanel
              icon={<Play size={22} />}
              title="Rien à reprendre pour le moment"
              message="Lancez un épisode ou ouvrez un chapitre : votre progression apparaîtra ici pour reprendre en un clic."
              actions={
                <>
                  {exploreDramas}
                  {discoverStories}
                </>
              }
            />
          ) : (
            <div className="resume-duo-grid">
              {resumeDrama && resumeEp ? (
                <button className="resume-visual-card" onClick={() => onWatchEpisode(resumeDrama, resumeEp)}>
                  <img src={resumeDrama.banner} alt={resumeDrama.title} />
                  <div className="resume-visual-content">
                    <span className="kicker" style={{ fontSize: 10 }}>
                      VIDÉO · SÉRIE
                    </span>
                    <strong style={{ display: 'block', fontFamily: 'var(--serif)', fontSize: 22, color: 'var(--ivory)', margin: '2px 0' }}>
                      {resumeDrama.title}
                    </strong>
                    <small style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 10 }}>
                      Saison 1, Épisode {resumeEp.number}
                    </small>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="progress-line-row" style={{ flex: 1 }}>
                        <span className="progress-track">
                          <i style={{ width: `${watchPct}%` }} />
                        </span>
                        <span style={{ fontSize: 11.5, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                          {watchPct} % visionné
                        </span>
                      </div>
                      <span className="btn btn-coral btn-sm" style={{ height: 32, padding: '0 12px' }}>
                        <Play size={12} fill="currentColor" /> Continuer
                      </span>
                    </div>
                  </div>
                </button>
              ) : null}

              {resumeStory && resumeCh ? (
                <button className="resume-visual-card" onClick={() => onContinueReading(resumeStory, resumeCh.id)}>
                  <img src={resumeStory.banner} alt={resumeStory.title} />
                  <div className="resume-visual-content">
                    <span className="kicker" style={{ fontSize: 10 }}>
                      ÉCRITURE · RÉCIT
                    </span>
                    <strong style={{ display: 'block', fontFamily: 'var(--serif)', fontSize: 22, color: 'var(--ivory)', margin: '2px 0' }}>
                      {resumeStory.title}
                    </strong>
                    <small style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 10 }}>
                      Chapitre {resumeCh.number} sur {resumeStory.totalChaptersLabel}
                    </small>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="progress-line-row" style={{ flex: 1 }}>
                        <span className="progress-track">
                          <i style={{ width: `${readPct}%` }} />
                        </span>
                        <span style={{ fontSize: 11.5, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                          {readPct} % lu
                        </span>
                      </div>
                      <span className="btn btn-coral btn-sm" style={{ height: 32, padding: '0 12px' }}>
                        <BookOpen size={12} /> Lire
                      </span>
                    </div>
                  </div>
                </button>
              ) : null}
            </div>
          )}
        </section>

        <section>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 22, margin: '0 0 14px', color: 'var(--ivory)' }}>
            Mes titres sauvegardés
          </h2>

          <div className="chip-group" style={{ marginBottom: 18 }}>
            {(['all', 'dramas', 'stories', 'unlocked'] as const).map((t) => (
              <button key={t} className={`chip-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                {t === 'all'
                  ? 'Tous'
                  : t === 'dramas'
                    ? 'Dramas'
                    : t === 'stories'
                      ? 'Histoires'
                      : `Débloqués (${unlockedIds.length})`}
              </button>
            ))}
          </div>

          {tab === 'unlocked' ? (
            unlockedIds.length > 0 ? (
              <div>
                {dramas.flatMap((d) =>
                  d.episodes
                    .filter((e) => unlockedIds.includes(e.id))
                    .map((e) => (
                      <button key={e.id} className="episode-row-ref" style={{ gridTemplateColumns: '40px 1fr auto' }} onClick={() => onWatchEpisode(d, e)}>
                        <Clapperboard size={16} style={{ color: 'var(--coral)' }} />
                        <div className="episode-row-text">
                          <strong>{d.title} — Ép. {e.number} : {e.title}</strong>
                          <p>{e.duration} · Épisode débloqué</p>
                        </div>
                        <ArrowRight size={14} />
                      </button>
                    ))
                )}
                {stories.flatMap((s) =>
                  s.chapters
                    .filter((c) => unlockedIds.includes(c.id))
                    .map((c) => (
                      <button key={c.id} className="episode-row-ref" style={{ gridTemplateColumns: '40px 1fr auto' }} onClick={() => onContinueReading(s, c.id)}>
                        <BookOpen size={16} style={{ color: 'var(--coral)' }} />
                        <div className="episode-row-text">
                          <strong>{s.title} — Ch. {c.number} : {c.title}</strong>
                          <p>{c.minutes} min · Chapitre débloqué</p>
                        </div>
                        <ArrowRight size={14} />
                      </button>
                    ))
                )}
              </div>
            ) : (
              <EmptyPanel
                icon={<Bookmark size={22} />}
                title="Aucun contenu débloqué pour l’instant"
                message="Les épisodes et chapitres achetés à l’unité apparaîtront ici. Explorez le catalogue pour trouver votre prochaine histoire."
                actions={
                  <>
                    {exploreDramas}
                    {discoverStories}
                  </>
                }
              />
            )
          ) : isLoading ? (
            <div className="saved-grid-4" aria-busy="true">
              {[0, 1, 2, 3].map((tile) => (
                <span
                  key={tile}
                  className="skeleton-block"
                  style={{ display: 'block', minHeight: 230, borderRadius: 'var(--radius)' }}
                />
              ))}
            </div>
          ) : combinedSaved.length === 0 ? (
            <EmptyPanel
              icon={tab === 'stories' ? <BookOpen size={22} /> : <Clapperboard size={22} />}
              title={
                tab === 'all'
                  ? 'Votre bibliothèque est vide'
                  : tab === 'dramas'
                    ? 'Aucune série sauvegardée'
                    : 'Aucune histoire sauvegardée'
              }
              message={
                tab === 'all'
                  ? 'Ajoutez des séries et des histoires à vos favoris pour les retrouver ici, sur tous vos appareils.'
                  : tab === 'dramas'
                    ? 'Enregistrez une série avec le bouton « Ma liste » pour la retrouver dans cet onglet.'
                    : 'Enregistrez une histoire pour la retrouver ici et reprendre votre lecture quand vous voulez.'
              }
              actions={
                <>
                  {tab === 'stories' ? discoverStories : exploreDramas}
                  {tab === 'all' ? discoverStories : null}
                </>
              }
            />
          ) : (
            <div className="saved-grid-4">
              {combinedSaved.map((item) => (
                <button key={item.id} className="saved-tile-card" onClick={item.onClick}>
                  <img src={item.image} alt={item.title} loading="lazy" />
                  <div className="saved-tile-body">
                    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', color: 'var(--ivory-2)' }}>
                      {item.kind}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, marginTop: 4 }}>
                      <strong style={{ fontFamily: 'var(--serif)', fontSize: 16, lineHeight: 1.15, color: 'var(--ivory)' }}>
                        {item.title}
                      </strong>
                      <span
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          border: '1px solid rgba(255,255,255,0.45)',
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                          color: 'var(--ivory)',
                        }}
                      >
                        {item.kind === 'DRAME' ? <Play size={11} fill="currentColor" /> : <BookOpen size={11} />}
                      </span>
                    </div>
                  </div>
                  <span className="saved-tile-progress">
                    <i style={{ width: `${item.pct}%` }} />
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Screen 9 Right Account & Wallet Panel */}
      <aside className="profile-sidebar-panel">
        <LibrarySidebarIdentity hasPass={hasPass} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
          <Calendar size={17} style={{ color: 'var(--text-secondary)' }} />
          <div>
            <small style={{ display: 'block', fontSize: 11.5, color: 'var(--text-muted)' }}>
              {hasPass ? 'Prochain renouvellement' : 'Formule disponible'}
            </small>
            <strong style={{ fontSize: 14 }}>{hasPass ? '15 mars 2026' : 'Accès mensuel · 3 000 FCFA'}</strong>
          </div>
        </div>

        <button className="wallet-panel-burgundy" onClick={() => go('premium')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Coins size={22} style={{ color: 'var(--coral)' }} />
            <div>
              <small style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)' }}>Mon portefeuille</small>
              <strong style={{ fontSize: 22, color: 'var(--ivory)' }}>{coins} crédits</strong>
            </div>
          </div>
          <ChevronRight size={18} style={{ color: 'var(--text-secondary)' }} />
        </button>

        <div>
          <button className="profile-menu-item" onClick={() => go('premium')}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <Crown size={16} style={{ color: 'var(--text-secondary)' }} /> Abonnement
            </span>
            <ChevronRight size={15} style={{ color: 'var(--text-muted)' }} />
          </button>

          <button className="profile-menu-item" onClick={() => go('premium')}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <CreditCard size={16} style={{ color: 'var(--text-secondary)' }} /> Paiements
            </span>
            <ChevronRight size={15} style={{ color: 'var(--text-muted)' }} />
          </button>

          <button className="profile-menu-item" onClick={() => go('profile')}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <BookOpen size={16} style={{ color: 'var(--text-secondary)' }} /> Préférences de lecture
            </span>
            <ChevronRight size={15} style={{ color: 'var(--text-muted)' }} />
          </button>

          <button className="profile-menu-item" onClick={() => onNotify?.("Langue de l'interface : Français")}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <Globe size={16} style={{ color: 'var(--text-secondary)' }} /> Langue
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: 12.5 }}>
              Français <ChevronRight size={15} />
            </span>
          </button>

          <AuthSidebarAction onNotify={onNotify} go={go} />
        </div>
      </aside>
    </main>
  )
}

function LibrarySidebarIdentity({ hasPass }: { hasPass: boolean }) {
  const { user, isAuthenticated } = useAuth()
  const displayName = getUserDisplayName(user) || 'Invité JOTAAY'
  const initials = getUserInitials(user)
  const avatarUrl = typeof user?.avatar === 'string' ? user.avatar : null
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
      <span className="avatar-circle" style={{ width: 54, height: 54 }}>
        {avatarUrl ? <img src={avatarUrl} alt={displayName} /> : <span className="avatar-initials" style={{ fontSize: 16 }}>{initials}</span>}
      </span>
      <div>
        <strong style={{ display: 'block', fontSize: 18, color: 'var(--ivory)' }}>{displayName}</strong>
        <span className="badge-pill burgundy" style={{ marginTop: 4 }}>
          {isAuthenticated ? (hasPass ? 'Premium' : 'Membre') : 'Invité'}
        </span>
        <small style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
          {isAuthenticated ? (user?.email || (hasPass ? 'Membre Premium' : 'Accès libre JOTAAY')) : 'Connectez-vous pour personnaliser votre espace'}
        </small>
      </div>
    </div>
  )
}

function AuthSidebarAction({ onNotify, go }: { onNotify?: (msg: string) => void; go: (path: string) => void }) {
  const { isAuthenticated, logout } = useAuth()
  if (!isAuthenticated) {
    return (
      <button
        className="profile-menu-item"
        style={{ borderBottom: 0, color: 'var(--coral)', marginTop: 4 }}
        onClick={() => go('profile')}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <LogOut size={16} style={{ transform: 'scaleX(-1)' }} /> Se connecter
        </span>
      </button>
    )
  }
  return (
    <button
      className="profile-menu-item"
      style={{ borderBottom: 0, color: 'var(--coral)', marginTop: 4 }}
      onClick={async () => {
        await logout()
        onNotify?.('Vous êtes déconnecté.')
        go('home')
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
        <LogOut size={16} /> Déconnexion
      </span>
    </button>
  )
}

export function ProfilePage({
  coins,
  hasPass,
  savedCount,
  unlockedCount,
  prefs,
  walletLoading = false,
  walletError = null,
  onRetryWallet,
  onUpdatePrefs,
  onOpenAuth,
  go,
}: {
  coins: number
  hasPass: boolean
  savedCount: number
  unlockedCount: number
  prefs: UserPreferences
  walletLoading?: boolean
  walletError?: string | null
  onRetryWallet?: () => void
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void
  onOpenAuth: (mode?: 'login' | 'register') => void
  go: (path: string) => void
}) {
  const { user, isAuthenticated, logout, isLoading } = useAuth()
  const displayName = getUserDisplayName(user) || 'Invité JOTAAY'
  const initials = getUserInitials(user)
  const avatarUrl = typeof user?.avatar === 'string' ? user.avatar : null
  const email = user?.email || 'Connectez-vous pour synchroniser votre compte.'

  return (
    <main className="page-container">
      <section className="profile-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <span className="avatar-circle" style={{ width: 64, height: 64 }}>
            {avatarUrl ? <img src={avatarUrl} alt={displayName} /> : <span className="avatar-initials" style={{ fontSize: 18 }}>{initials}</span>}
          </span>
          <div>
            <span className="eyebrow">{isAuthenticated ? 'MEMBRE JOTAAY' : 'BIENVENUE SUR JOTAAY'}</span>
            <h1 style={{ fontFamily: 'var(--serif)', fontSize: 34, margin: '6px 0 4px' }}>{displayName}</h1>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
              {email}
            </p>
          </div>
        </div>

        {isAuthenticated ? (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-coral" onClick={() => go('premium')}>
              {hasPass ? 'Membre Premium Actif' : 'Passer au Premium · 3 000 FCFA'}
            </button>
            <button
              className="btn btn-ghost"
              onClick={async () => {
                await logout()
                go('home')
              }}
            >
              <LogOut size={15} /> Se déconnecter
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-coral" onClick={() => onOpenAuth('login')} disabled={isLoading}>
              Se connecter
            </button>
            <button className="btn btn-ghost" onClick={() => onOpenAuth('register')} disabled={isLoading}>
              Créer un compte
            </button>
          </div>
        )}
      </section>

      {!isAuthenticated ? (
        <div className="auth-cta-panel">
          <div>
            <strong>Votre espace personnel vous attend</strong>
            <p>
              Connectez-vous pour suivre votre portefeuille, retrouver votre bibliothèque et synchroniser vos
              préférences de lecture sur tous vos appareils.
            </p>
          </div>
          <div className="auth-cta-actions">
            <button className="btn btn-coral btn-sm" onClick={() => onOpenAuth('register')}>
              Créer un compte
            </button>
          </div>
        </div>
      ) : null}

      {isAuthenticated && walletError ? (
        <div style={{ marginBottom: 26 }}>
          <ErrorPanel
            title="Portefeuille indisponible"
            message={walletError}
            onRetry={onRetryWallet}
            retryLabel="Réessayer"
          />
        </div>
      ) : null}

      <section className="stats-grid-3">
        <button className="stat-tile" onClick={() => go('premium')} aria-busy={walletLoading}>
          <span className="eyebrow">
            <Coins size={11} /> PORTEFEUILLE
          </span>
          {walletLoading ? (
            <span style={{ display: 'grid', gap: 8, margin: '14px 0 8px' }}>
              <SkeletonBlock width={96} height={30} />
              <SkeletonBlock width={150} height={12} />
            </span>
          ) : (
            <>
              <div style={{ fontFamily: 'var(--serif)', fontSize: 30, fontWeight: 600, margin: '12px 0 4px' }}>
                {fmt(coins)} <small style={{ fontSize: 13.5, color: 'var(--coral)' }}>crédits</small>
              </div>
              <small style={{ color: 'var(--text-muted)' }}>Recharger avec Wave ou Orange Money →</small>
            </>
          )}
        </button>

        <button className="stat-tile" onClick={() => go('library')}>
          <span className="eyebrow">
            <Bookmark size={11} /> MA BIBLIOTHÈQUE
          </span>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 30, fontWeight: 600, margin: '12px 0 4px' }}>
            {savedCount} <small style={{ fontSize: 13.5, color: 'var(--coral)' }}>titres</small>
          </div>
          <small style={{ color: 'var(--text-muted)' }}>Ouvrir ma bibliothèque →</small>
        </button>

        <button className="stat-tile" onClick={() => go('premium')}>
          <span className="eyebrow">
            <ShieldCheck size={11} /> ABONNEMENT
          </span>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 30, fontWeight: 600, margin: '12px 0 4px' }}>
            {hasPass ? 'Premium' : 'Libre'} <small style={{ fontSize: 13.5, color: 'var(--coral)' }}>{unlockedCount} débloqués</small>
          </div>
          <small style={{ color: 'var(--text-muted)' }}>Gérer mon abonnement →</small>
        </button>
      </section>

      <section className="settings-card">
        <div>
          <span className="eyebrow">PRÉFÉRENCES</span>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 22, margin: '6px 0 0' }}>Lecture vidéo &amp; liseuse</h2>
        </div>

        <div className="setting-row">
          <div>
            <strong style={{ display: 'block', fontSize: 14 }}>Qualité vidéo par défaut</strong>
            <small style={{ color: 'var(--text-muted)' }}>Appliquée automatiquement à chaque épisode</small>
          </div>
          <div className="chip-group">
            {videoQualities.map((q: VideoQuality) => (
              <button
                key={q}
                className={`chip-btn ${prefs.defaultQuality === q ? 'active' : ''}`}
                onClick={() => onUpdatePrefs({ defaultQuality: q })}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-row">
          <div>
            <strong style={{ display: 'block', fontSize: 14 }}>Enchaînement épisode suivant</strong>
            <small style={{ color: 'var(--text-muted)' }}>Afficher la recommandation en fin d'épisode</small>
          </div>
          <button
            className={`chip-btn ${prefs.autoPlayNext ? 'active' : ''}`}
            onClick={() => onUpdatePrefs({ autoPlayNext: !prefs.autoPlayNext })}
          >
            {prefs.autoPlayNext ? 'Activé' : 'Désactivé'}
          </button>
        </div>

        <div className="setting-row">
          <div>
            <strong style={{ display: 'block', fontSize: 14 }}>Papier de la liseuse</strong>
            <small style={{ color: 'var(--text-muted)' }}>Fond par défaut pour les chapitres</small>
          </div>
          <div className="chip-group">
            {([
              ['ivory', 'Ivoire'],
              ['sepia', 'Sépia'],
              ['dark', 'Nuit'],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                className={`chip-btn ${prefs.readerTheme === value ? 'active' : ''}`}
                onClick={() => onUpdatePrefs({ readerTheme: value })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-row">
          <div>
            <strong style={{ display: 'block', fontSize: 14 }}>Interlignage de lecture</strong>
            <small style={{ color: 'var(--text-muted)' }}>Confort des paragraphes</small>
          </div>
          <div className="chip-group">
            {([
              ['compact', 'Compact'],
              ['normal', 'Normal'],
              ['airy', 'Aéré'],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                className={`chip-btn ${prefs.readerSpacing === value ? 'active' : ''}`}
                onClick={() => onUpdatePrefs({ readerSpacing: value })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="profile-card" style={{ marginTop: 20 }}>
        <span className="eyebrow">JOTAAY STUDIOS</span>
        <h2 style={{ fontFamily: 'var(--serif)', fontSize: 22, margin: '6px 0 14px' }}>À propos, Assistance &amp; Réseaux</h2>
        <div className="chip-group" style={{ flexWrap: 'wrap', gap: 10 }}>
          <a className="chip-btn" href="#/admin">Administration</a>
          <span className="chip-btn">Studio Dakar · Almadies</span>
          <span className="chip-btn">Wave &amp; Orange Money</span>
          <span className="chip-btn">care@jotaay.sn</span>
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 14 }}>
          © 2026 JOTAAY Studios · Dakar, Sénégal · Instagram · X · YouTube
        </p>
      </section>
    </main>
  )
}
