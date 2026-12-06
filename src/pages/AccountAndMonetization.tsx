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
import {
  ARTWORK,
  coinPacks,
  dramas,
  stories,
  subscriptionPlans,
  videoQualities,
  type Drama,
  type Episode,
  type Story,
  type VideoQuality,
} from '../data'
import type {
  CheckoutIntent,
  ReadProgress,
  Transaction,
  UserPreferences,
  WatchProgress,
} from '../types'

const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n)

export function PremiumWalletPage({
  coins,
  hasPass,
  transactions,
  onStartCheckout,
}: {
  coins: number
  hasPass: boolean
  transactions: Transaction[]
  onStartCheckout: (intent: CheckoutIntent) => void
}) {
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

      <section style={{ marginBottom: 56 }}>
        <div className="section-head">
          <h2>Abonnements</h2>
        </div>

        <div className="plans-grid">
          {subscriptionPlans.map((plan) => (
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

      <section style={{ marginBottom: 56 }}>
        <div className="section-head">
          <h2>Recharges de crédits</h2>
        </div>

        <div className="packs-grid">
          {coinPacks.map((pack) => (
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
          <h2>Historique récent</h2>
        </div>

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
  const resumeDrama = (watchProgress && dramas.find((d) => d.id === watchProgress.dramaId)) || dramas[0]
  const resumeEp = resumeDrama.episodes.find((e) => e.id === watchProgress?.episodeId) || resumeDrama.episodes[0]
  const resumeStory = (readProgress && stories.find((s) => s.id === readProgress.storyId)) || stories[0]
  const resumeCh = resumeStory.chapters.find((c) => c.id === readProgress?.chapterId) || resumeStory.chapters[0]
  const watchPct = Math.round(watchProgress?.percent ?? 62)
  const readPct = Math.round(readProgress?.percent ?? 50)

  const combinedSaved = [
    ...(tab === 'all' || tab === 'dramas'
      ? myDramas.map((d) => ({
          id: d.id,
          kind: 'DRAME' as const,
          title: d.title,
          image: d.image,
          pct: 64,
          onClick: () => onOpenDrama(d),
        }))
      : []),
    ...(tab === 'all' || tab === 'stories'
      ? myStories.map((s) => ({
          id: s.id,
          kind: 'RÉCIT' as const,
          title: s.title,
          image: s.cover,
          pct: 48,
          onClick: () => onOpenStory(s),
        }))
      : []),
  ]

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

        <section style={{ marginBottom: 38 }}>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 22, margin: '0 0 14px', color: 'var(--ivory)' }}>
            Reprendre
          </h2>

          <div className="resume-duo-grid">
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
          </div>
        </section>

        <section>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 22, margin: '0 0 14px', color: 'var(--ivory)' }}>
            Mes titres sauvegardés
          </h2>

          <div className="chip-group" style={{ marginBottom: 18 }}>
            {(['all', 'dramas', 'stories', 'unlocked'] as const).map((t) => (
              <button key={t} className={`chip-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                {t === 'all'
                  ? 'Tout'
                  : t === 'dramas'
                    ? 'Séries vidéo'
                    : t === 'stories'
                      ? 'Histoires écrites'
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
              <div className="settings-card" style={{ textAlign: 'center', padding: 32 }}>
                <Bookmark size={22} style={{ color: 'var(--coral)', margin: '0 auto' }} />
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                  Aucun épisode ou chapitre premium débloqué à l’unité pour le moment.
                </p>
              </div>
            )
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
          <span className="avatar-circle" style={{ width: 54, height: 54 }}>
            <img src={ARTWORK.story3} alt="Aïssatou Koné" />
          </span>
          <div>
            <strong style={{ display: 'block', fontSize: 18, color: 'var(--ivory)' }}>Aïssatou Koné</strong>
            <span className="badge-pill burgundy" style={{ marginTop: 4 }}>
              {hasPass ? 'Premium' : 'Membre'}
            </span>
            <small style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
              {hasPass ? 'Membre Premium' : 'Accès libre JOTAAY'}
            </small>
          </div>
        </div>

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

          <button className="profile-menu-item" onClick={() => onNotify?.('Langue de l’interface : Français')}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <Globe size={16} style={{ color: 'var(--text-secondary)' }} /> Langue
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: 12.5 }}>
              Français <ChevronRight size={15} />
            </span>
          </button>

          <button
            className="profile-menu-item"
            style={{ borderBottom: 0, color: 'var(--coral)', marginTop: 4 }}
            onClick={() => onNotify?.('Session active · Aïssatou Koné')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <LogOut size={16} /> Déconnexion
            </span>
          </button>
        </div>
      </aside>
    </main>
  )
}

export function ProfilePage({
  coins,
  hasPass,
  savedCount,
  unlockedCount,
  prefs,
  onUpdatePrefs,
  go,
}: {
  coins: number
  hasPass: boolean
  savedCount: number
  unlockedCount: number
  prefs: UserPreferences
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void
  go: (path: string) => void
}) {
  return (
    <main className="page-container">
      <section className="profile-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <span className="avatar-circle" style={{ width: 64, height: 64 }}>
            <img src={ARTWORK.story3} alt="Aïssatou Koné" />
          </span>
          <div>
            <span className="eyebrow">MEMBRE JOTAAY · DAKAR</span>
            <h1 style={{ fontFamily: 'var(--serif)', fontSize: 34, margin: '6px 0 4px' }}>Aïssatou Koné</h1>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
              aissatou.kone@jotaay.sn · Membre depuis 2025
            </p>
          </div>
        </div>

        <button className="btn btn-coral" onClick={() => go('premium')}>
          {hasPass ? 'Membre Premium Actif' : 'Passer au Premium · 3 000 FCFA'}
        </button>
      </section>

      <section className="stats-grid-3">
        <button className="stat-tile" onClick={() => go('premium')}>
          <span className="eyebrow">
            <Coins size={11} /> PORTEFEUILLE
          </span>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 30, fontWeight: 600, margin: '12px 0 4px' }}>
            {fmt(coins)} <small style={{ fontSize: 13.5, color: 'var(--coral)' }}>crédits</small>
          </div>
          <small style={{ color: 'var(--text-muted)' }}>Recharger avec Wave ou Orange Money →</small>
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
            <small style={{ color: 'var(--text-muted)' }}>Afficher la recommandation en fin d’épisode</small>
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
    </main>
  )
}
