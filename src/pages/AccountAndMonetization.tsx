import { useState } from 'react'
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Clapperboard,
  Coins,
  Crown,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import {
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
import { DramaCard, DramaTitle, StoryPosterCard, Reveal } from '../components/Shared'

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
      <Reveal delay={0.05}>
      <div className="page-header">
        <span className="eyebrow eyebrow-rule">PREMIUM &amp; PORTEFEUILLE</span>
        <h1>
          Regardez et lisez <em>sans limites.</em>
        </h1>
        <p>
          Abonnez-vous au Pass AUREA ou rechargez vos pièces à la carte via Wave et Orange Money.
        </p>
      </div>
      </Reveal>

      <Reveal delay={0.16}>
      <section className="wallet-hero-card">
        <div>
          <span className="eyebrow">PORTEFEUILLE &amp; STATUT</span>
          <div className="wallet-balance-num">
            {fmt(coins)} <span>pièces disponibles</span>
          </div>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Formule actuelle :{' '}
            <strong style={{ color: hasPass ? 'var(--gold-bright)' : 'var(--text)' }}>
              {hasPass ? 'Pass AUREA Actif (Accès intégral)' : 'Accès libre · À l’épisode ou Pass'}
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
            Validation mobile instantanée en FCFA · Sans frais cachés
          </small>
        </div>
      </section>
      </Reveal>

      <Reveal delay={0.28}>
      <section style={{ marginBottom: 60 }}>
        <div className="section-head">
          <h2>Abonnements</h2>
        </div>

        <div className="plans-grid">
          {subscriptionPlans.map((plan) => (
            <article
              key={plan.id}
              className={`plan-card ${plan.badge ? 'recommended' : ''}`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="eyebrow">
                  <Crown size={12} /> {plan.name}
                </span>
                {(plan.badge || plan.savings) && (
                  <span className="pill-badge gold">{plan.badge || plan.savings}</span>
                )}
              </div>

              <div className="plan-price">
                {fmt(plan.price)} FCFA <small>/ {plan.period}</small>
              </div>

              <ul className="plan-perks">
                {plan.perks.map((perk) => (
                  <li key={perk}>
                    <Check size={15} /> <span>{perk}</span>
                  </li>
                ))}
              </ul>

              <button
                className={`btn ${plan.badge ? 'btn-gold btn-shine' : 'btn-outline-gold'}`}
                style={{ marginTop: 'auto' }}
                disabled={hasPass}
                onClick={() => onStartCheckout({ kind: 'subscription', plan })}
              >
                {hasPass ? (
                  <>
                    <Check size={15} /> Actif sur votre compte
                  </>
                ) : (
                  <>
                    S’abonner avec Wave / Orange Money <ArrowRight size={15} />
                  </>
                )}
              </button>
            </article>
          ))}
        </div>
      </section>
      </Reveal>

      <Reveal delay={0.4}>
      <section style={{ marginBottom: 60 }}>
        <div className="section-head">
          <h2>Recharges de pièces</h2>
        </div>

        <div className="packs-grid">
          {coinPacks.map((pack) => (
            <article key={pack.id} className={`pack-card ${pack.popular ? 'popular' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>{pack.label}</span>
                {pack.popular && <span className="pill-badge gold">Populaire</span>}
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
                <Coins size={20} style={{ color: 'var(--gold)' }} />
                <strong style={{ fontFamily: 'var(--serif)', fontSize: 32 }}>{pack.coins}</strong>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>pièces</span>
              </div>

              {pack.bonus ? (
                <span style={{ fontSize: 11.5, color: 'var(--green)', marginBottom: 16 }}>{pack.bonus}</span>
              ) : (
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 16 }}>Crédit immédiat</span>
              )}

              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 18 }}>{fmt(pack.price)} FCFA</div>

              <button
                className={`btn btn-sm ${pack.popular ? 'btn-gold btn-shine' : 'btn-ghost'}`}
                style={{ marginTop: 'auto', width: '100%' }}
                onClick={() => onStartCheckout({ kind: 'pack', pack })}
              >
                Choisir <ArrowRight size={14} />
              </button>
            </article>
          ))}
        </div>
      </section>
      </Reveal>

      <Reveal delay={0.52}>
      <section>
        <div className="section-head">
          <h2>Historique récent</h2>
        </div>

        <div className="episode-list">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                padding: '18px 8px',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    display: 'grid',
                    placeItems: 'center',
                    background: tx.kind === 'debit' ? 'rgba(255,255,255,0.05)' : 'var(--gold-tint)',
                    color: tx.kind === 'debit' ? 'var(--text-secondary)' : 'var(--gold)',
                  }}
                >
                  {tx.kind === 'subscription' ? <Crown size={16} /> : <Coins size={16} />}
                </span>
                <div>
                  <strong style={{ display: 'block', fontSize: 14 }}>{tx.title}</strong>
                  <small style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {tx.detail} · {tx.date}
                  </small>
                </div>
              </div>
              <strong
                style={{
                  fontSize: 13.5,
                  color: tx.kind === 'debit' ? 'var(--text-secondary)' : 'var(--green)',
                }}
              >
                {tx.amountLabel}
              </strong>
            </div>
          ))}
        </div>
      </section>
      </Reveal>
    </main>
  )
}

export function LibraryPage({
  savedDramas,
  savedStories,
  unlockedIds,
  watchProgress,
  readProgress,
  onToggleSaveDrama,
  onOpenDrama,
  onWatchEpisode,
  onOpenStory,
  onContinueReading,
  go,
}: {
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
  go: (path: string) => void
}) {
  const [tab, setTab] = useState<'all' | 'dramas' | 'stories' | 'unlocked'>('all')
  const myDramas = dramas.filter((d) => savedDramas.includes(d.id))
  const myStories = stories.filter((s) => savedStories.includes(s.id))
  const resumeDrama = watchProgress ? dramas.find((d) => d.id === watchProgress.dramaId) : dramas[3]
  const resumeEp = resumeDrama
    ? resumeDrama.episodes.find((e) => e.id === watchProgress?.episodeId) || resumeDrama.episodes[0]
    : undefined
  const resumeStory = readProgress ? stories.find((s) => s.id === readProgress.storyId) : stories[0]
  const resumeCh = resumeStory
    ? resumeStory.chapters.find((c) => c.id === readProgress?.chapterId) || resumeStory.chapters[0]
    : undefined

  return (
    <main className="page-container">
      <Reveal delay={0.05}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <span className="eyebrow eyebrow-rule">MA BIBLIOTHÈQUE</span>
          <h1>
            Votre salon de <em>cinéma et lecture.</em>
          </h1>
          <p>Reprenez vos séries en cours, vos lectures et vos titres favoris.</p>
        </div>
        <button className="btn btn-outline-gold btn-sm" onClick={() => go('profile')}>
          Mon profil <ArrowRight size={14} />
        </button>
      </div>
      </Reveal>

      <Reveal delay={0.16}>
      <div className="chip-group" style={{ marginBottom: 40 }}>
        {(['all', 'dramas', 'stories', 'unlocked'] as const).map((t) => (
          <button key={t} className={`chip-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'all'
              ? 'Tout'
              : t === 'dramas'
                ? `Séries (${myDramas.length})`
                : t === 'stories'
                  ? `Histoires (${myStories.length})`
                  : `Débloqués (${unlockedIds.length})`}
          </button>
        ))}
      </div>
      </Reveal>

      {tab === 'all' && (
        <Reveal delay={0.28}>
        <section style={{ marginBottom: 60 }}>
          <div className="section-head">
            <h2>Reprendre</h2>
          </div>
          <div className="continue-grid reveal-stagger">
            {resumeDrama && resumeEp && (
              <button className="resume-card" onClick={() => onWatchEpisode(resumeDrama, resumeEp)}>
                <div className="resume-thumb">
                  <img src={resumeEp.image} alt={resumeDrama.title} />
                  <span className="resume-thumb-play">
                    <Play size={14} fill="currentColor" />
                  </span>
                  <span className="resume-progress-track">
                    <i style={{ width: `${watchProgress?.percent ?? 42}%` }} />
                  </span>
                </div>
                <div className="resume-info">
                  <span className="eyebrow">SÉRIE · ÉP. {resumeEp.number}</span>
                  <strong>
                    <DramaTitle drama={resumeDrama} />
                  </strong>
                  <span>{resumeEp.title}</span>
                </div>
              </button>
            )}

            {resumeStory && resumeCh && (
              <button className="resume-card" onClick={() => onContinueReading(resumeStory, resumeCh.id)}>
                <div className="resume-thumb">
                  <img src={resumeStory.banner} alt={resumeStory.title} />
                  <span className="resume-thumb-play">
                    <BookOpen size={14} />
                  </span>
                  <span className="resume-progress-track">
                    <i style={{ width: `${readProgress?.percent ?? 35}%` }} />
                  </span>
                </div>
                <div className="resume-info">
                  <span className="eyebrow">HISTOIRE · CH. {resumeCh.number}</span>
                  <strong>{resumeStory.title}</strong>
                  <span>{resumeCh.title}</span>
                </div>
              </button>
            )}
          </div>
        </section>
        </Reveal>
      )}

      {(tab === 'all' || tab === 'dramas') && (
        <Reveal delay={0.4}>
        <section style={{ marginBottom: 60 }}>
          <div className="section-head">
            <h2>Séries enregistrées</h2>
          </div>
          {myDramas.length > 0 ? (
            <div className="drama-grid-4 reveal-stagger">
              {myDramas.map((d) => (
                <DramaCard
                  key={d.id}
                  drama={d}
                  compact
                  saved
                  onToggleSave={() => onToggleSaveDrama(d.id)}
                  onOpen={() => onOpenDrama(d)}
                />
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>Aucune série enregistrée pour le moment.</p>
          )}
        </section>
        </Reveal>
      )}

      {(tab === 'all' || tab === 'stories') && (
        <Reveal delay={0.4}>
        <section style={{ marginBottom: 60 }}>
          <div className="section-head">
            <h2>Histoires enregistrées</h2>
          </div>
          {myStories.length > 0 ? (
            <div className="stories-catalog-grid reveal-stagger">
              {myStories.map((s) => (
                <StoryPosterCard key={s.id} story={s} onOpen={() => onOpenStory(s)} />
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>Aucune histoire enregistrée pour le moment.</p>
          )}
        </section>
        </Reveal>
      )}

      {tab === 'unlocked' && (
        <Reveal delay={0.52}>
        <section>
          <div className="section-head">
            <h2>Contenus débloqués</h2>
          </div>
          {unlockedIds.length > 0 ? (
            <div className="episode-list">
              {dramas.flatMap((d) =>
                d.episodes
                  .filter((e) => unlockedIds.includes(e.id))
                  .map((e) => (
                    <button
                      key={e.id}
                      className="episode-row"
                      onClick={() => onWatchEpisode(d, e)}
                    >
                      <Clapperboard size={16} style={{ color: 'var(--gold)' }} />
                      <div className="episode-row-body">
                        <strong>
                          {d.title} {d.titleAccent ?? ''} — Ép. {e.number} : {e.title}
                        </strong>
                        <p>{e.duration} · Épisode débloqué</p>
                      </div>
                      <ArrowRight size={15} />
                    </button>
                  ))
              )}
              {stories.flatMap((s) =>
                s.chapters
                  .filter((c) => unlockedIds.includes(c.id))
                  .map((c) => (
                    <button
                      key={c.id}
                      className="episode-row"
                      onClick={() => onContinueReading(s, c.id)}
                    >
                      <BookOpen size={16} style={{ color: 'var(--gold)' }} />
                      <div className="episode-row-body">
                        <strong>
                          {s.title} — Ch. {c.number} : {c.title}
                        </strong>
                        <p>{c.minutes} min · Chapitre débloqué</p>
                      </div>
                      <ArrowRight size={15} />
                    </button>
                  ))
              )}
            </div>
          ) : (
            <div className="settings-card" style={{ textAlign: 'center', padding: 40 }}>
              <Bookmark size={24} style={{ color: 'var(--gold)', margin: '0 auto' }} />
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                Aucun épisode ou chapitre premium débloqué à l’unité pour le moment.
              </p>
            </div>
          )}
        </section>
        </Reveal>
      )}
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
      <Reveal delay={0.05}>
      <section className="profile-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <span className="avatar-circle lg" style={{ width: 66, height: 66, fontSize: 26 }}>
            A
          </span>
          <div>
            <span className="eyebrow">MEMBRE AUREA · DAKAR</span>
            <h1 style={{ fontFamily: 'var(--serif)', fontSize: 36, margin: '6px 0 4px' }}>Aminata Diop</h1>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
              aminata.diop@aurea.sn · Membre depuis 2025
            </p>
          </div>
        </div>

        <button className="btn btn-gold btn-shine" onClick={() => go('premium')}>
          <Sparkles size={15} /> {hasPass ? 'Pass AUREA Actif' : 'Passer au Pass AUREA'}
        </button>
      </section>
      </Reveal>

      <Reveal delay={0.16}>
      <section className="stats-grid-3 reveal-stagger">
        <button className="stat-tile" onClick={() => go('premium')}>
          <span className="eyebrow">
            <Coins size={12} /> PORTEFEUILLE
          </span>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 32, fontWeight: 600, margin: '12px 0 4px' }}>
            {fmt(coins)} <small style={{ fontSize: 14, color: 'var(--gold)' }}>pièces</small>
          </div>
          <small style={{ color: 'var(--text-muted)' }}>Recharger avec Wave ou Orange Money →</small>
        </button>

        <button className="stat-tile" onClick={() => go('library')}>
          <span className="eyebrow">
            <Bookmark size={12} /> MA LISTE
          </span>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 32, fontWeight: 600, margin: '12px 0 4px' }}>
            {savedCount} <small style={{ fontSize: 14, color: 'var(--gold)' }}>titres</small>
          </div>
          <small style={{ color: 'var(--text-muted)' }}>Ouvrir ma bibliothèque →</small>
        </button>

        <button className="stat-tile" onClick={() => go('premium')}>
          <span className="eyebrow">
            <ShieldCheck size={12} /> ABONNEMENT
          </span>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 32, fontWeight: 600, margin: '12px 0 4px' }}>
            {hasPass ? 'Pass' : 'Libre'} <small style={{ fontSize: 14, color: 'var(--gold)' }}>{unlockedCount} débloqués</small>
          </div>
          <small style={{ color: 'var(--text-muted)' }}>Gérer mon abonnement →</small>
        </button>
      </section>
      </Reveal>

      <Reveal delay={0.3}>
      <section className="settings-card">
        <div>
          <span className="eyebrow">PRÉFÉRENCES</span>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 24, margin: '6px 0 0' }}>Lecture vidéo &amp; typographie</h2>
        </div>

        <div className="setting-row">
          <div>
            <strong style={{ display: 'block', fontSize: 14 }}>Qualité vidéo par défaut</strong>
            <small style={{ color: 'var(--text-muted)' }}>Appliquée automatiquement à chaque série</small>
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
            <strong style={{ display: 'block', fontSize: 14 }}>Typographie de lecture</strong>
            <small style={{ color: 'var(--text-muted)' }}>Style par défaut pour les histoires</small>
          </div>
          <div className="chip-group">
            <button
              className={`chip-btn ${prefs.readerFont === 'serif' ? 'active' : ''}`}
              onClick={() => onUpdatePrefs({ readerFont: 'serif' })}
            >
              Sérif littéraire
            </button>
            <button
              className={`chip-btn ${prefs.readerFont === 'sans' ? 'active' : ''}`}
              onClick={() => onUpdatePrefs({ readerFont: 'sans' })}
            >
              Sans-sérif épuré
            </button>
          </div>
        </div>
      </section>
      </Reveal>
    </main>
  )
}
