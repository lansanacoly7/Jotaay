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
import { DramaCard, DramaTitle, StoryPosterCard } from '../components/Shared'

const fmt = (n: number) => new Intl.NumberFormat('en-US').format(n)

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
      {/* 7. Payment Interface & Monetization Hub */}
      <div className="page-header">
        <span className="eyebrow eyebrow-rule">PREMIUM &amp; CREDIT WALLET</span>
        <h1>
          Stream &amp; read <em>without limits.</em>
        </h1>
        <p>
          Subscribe to AUREA Pass for unlimited access, or top up AUREA Coins to unlock individual episodes and
          chapters—powered by Wave and Orange Money.
        </p>
      </div>

      <section className="wallet-hero-card">
        <div>
          <span className="eyebrow">CREDIT WALLET &amp; MEMBERSHIP</span>
          <div className="wallet-balance-num">
            {fmt(coins)} <span>Coins available</span>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            Membership status:{' '}
            <strong style={{ color: hasPass ? 'var(--gold-bright)' : 'var(--text)' }}>
              {hasPass ? 'AUREA Pass Active (All Content Unlocked)' : 'Free Tier · Pay-per-episode or Pass'}
            </strong>
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="provider-chip">
              <i className="provider-dot wave" /> Wave Ready
            </span>
            <span className="provider-chip">
              <i className="provider-dot orange" /> Orange Money Ready
            </span>
          </div>
          <small style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            Instant FCFA mobile confirmation · Zero hidden fees
          </small>
        </div>
      </section>

      <section style={{ marginBottom: 46 }}>
        <div className="section-head">
          <div>
            <h2>Monthly &amp; Annual Subscriptions</h2>
            <p className="section-sub">Unlock 100% of Video Dramas and Serialized Stories</p>
          </div>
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
                className={`btn ${plan.badge ? 'btn-gold' : 'btn-outline-gold'}`}
                style={{ marginTop: 'auto' }}
                disabled={hasPass}
                onClick={() => onStartCheckout({ kind: 'subscription', plan })}
              >
                {hasPass ? (
                  <>
                    <Check size={15} /> Active on your account
                  </>
                ) : (
                  <>
                    Subscribe with Wave / Orange Money <ArrowRight size={15} />
                  </>
                )}
              </button>
            </article>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 46 }}>
        <div className="section-head">
          <div>
            <h2>Credit Wallet Top-Up Packs</h2>
            <p className="section-sub">Unlock individual episodes (15–20 Coins) or chapters (10–15 Coins)</p>
          </div>
        </div>

        <div className="packs-grid">
          {coinPacks.map((pack) => (
            <article key={pack.id} className={`pack-card ${pack.popular ? 'popular' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>{pack.label}</span>
                {pack.popular && <span className="pill-badge gold">Popular</span>}
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
                <Coins size={20} style={{ color: 'var(--gold)' }} />
                <strong style={{ fontFamily: 'var(--serif)', fontSize: 32 }}>{pack.coins}</strong>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Coins</span>
              </div>

              {pack.bonus ? (
                <span style={{ fontSize: 11.5, color: 'var(--green)', marginBottom: 14 }}>{pack.bonus}</span>
              ) : (
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 14 }}>Instant credit</span>
              )}

              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>{fmt(pack.price)} FCFA</div>

              <button
                className={`btn btn-sm ${pack.popular ? 'btn-gold' : 'btn-ghost'}`}
                style={{ marginTop: 'auto', width: '100%' }}
                onClick={() => onStartCheckout({ kind: 'pack', pack })}
              >
                Top up now <ArrowRight size={14} />
              </button>
            </article>
          ))}
        </div>
      </section>

      <section>
        <div className="section-head">
          <div>
            <h2>Recent Payment &amp; Unlock Activity</h2>
            <p className="section-sub">Your Wave, Orange Money, and Credit Wallet history</p>
          </div>
        </div>

        <div className="settings-card" style={{ padding: '6px 22px' }}>
          {transactions.map((tx) => (
            <div
              key={tx.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                padding: '15px 0',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    display: 'grid',
                    placeItems: 'center',
                    background: tx.kind === 'debit' ? 'rgba(255,255,255,0.06)' : 'var(--gold-tint)',
                    color: tx.kind === 'debit' ? 'var(--text-secondary)' : 'var(--gold)',
                  }}
                >
                  {tx.kind === 'subscription' ? <Crown size={16} /> : <Coins size={16} />}
                </span>
                <div>
                  <strong style={{ display: 'block', fontSize: 13.5 }}>{tx.title}</strong>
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
      {/* 10a. User Library */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <span className="eyebrow eyebrow-rule">MY LIBRARY</span>
          <h1>
            Your cinema &amp; <em>reading room.</em>
          </h1>
          <p>Resume watching, pick up chapters, and access every title you saved or unlocked.</p>
        </div>
        <button className="btn btn-outline-gold btn-sm" onClick={() => go('profile')}>
          Open User Profile <ArrowRight size={14} />
        </button>
      </div>

      <div className="chip-group" style={{ marginBottom: 30 }}>
        {(['all', 'dramas', 'stories', 'unlocked'] as const).map((t) => (
          <button key={t} className={`chip-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'all'
              ? 'All Activity'
              : t === 'dramas'
                ? `Saved Dramas (${myDramas.length})`
                : t === 'stories'
                  ? `Saved Stories (${myStories.length})`
                  : `Unlocked (${unlockedIds.length})`}
          </button>
        ))}
      </div>

      {tab === 'all' && (
        <section style={{ marginBottom: 46 }}>
          <div className="section-head">
            <div>
              <h2>Continue watching &amp; reading</h2>
            </div>
          </div>
          <div className="continue-grid">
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
                  <span className="eyebrow">VIDEO DRAMA · EP {resumeEp.number}</span>
                  <strong>
                    <DramaTitle drama={resumeDrama} />
                  </strong>
                  <span>{resumeEp.title}</span>
                  <small>
                    Resume watching <ArrowRight size={13} />
                  </small>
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
                  <span className="eyebrow">WRITTEN STORY · CH {resumeCh.number}</span>
                  <strong>{resumeStory.title}</strong>
                  <span>{resumeCh.title}</span>
                  <small>
                    Continue reading <ArrowRight size={13} />
                  </small>
                </div>
              </button>
            )}
          </div>
        </section>
      )}

      {(tab === 'all' || tab === 'dramas') && (
        <section style={{ marginBottom: 46 }}>
          <div className="section-head">
            <div>
              <h2>Saved video dramas</h2>
              <p className="section-sub">{myDramas.length} bookmarked series</p>
            </div>
          </div>
          {myDramas.length > 0 ? (
            <div className="drama-grid-4">
              {myDramas.map((d) => (
                <DramaCard
                  key={d.id}
                  drama={d}
                  saved
                  onToggleSave={() => onToggleSaveDrama(d.id)}
                  onOpen={() => onOpenDrama(d)}
                />
              ))}
            </div>
          ) : (
            <div className="settings-card">
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                No saved dramas yet. Bookmark any series to keep it here.
              </p>
            </div>
          )}
        </section>
      )}

      {(tab === 'all' || tab === 'stories') && (
        <section style={{ marginBottom: 46 }}>
          <div className="section-head">
            <div>
              <h2>Saved serialized stories</h2>
              <p className="section-sub">{myStories.length} bookmarked stories</p>
            </div>
          </div>
          {myStories.length > 0 ? (
            <div className="stories-catalog-grid">
              {myStories.map((s) => (
                <StoryPosterCard key={s.id} story={s} onOpen={() => onOpenStory(s)} />
              ))}
            </div>
          ) : (
            <div className="settings-card">
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                No saved stories yet. Bookmark any written story to read later.
              </p>
            </div>
          )}
        </section>
      )}

      {tab === 'unlocked' && (
        <section>
          <div className="section-head">
            <div>
              <h2>Unlocked premium items</h2>
              <p className="section-sub">Episodes and chapters permanently unlocked on your account</p>
            </div>
          </div>
          {unlockedIds.length > 0 ? (
            <div className="settings-card">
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
                          {d.title} {d.titleAccent ?? ''} — Ep {e.number}: {e.title}
                        </strong>
                        <p>{e.duration} · Unlocked Episode</p>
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
                          {s.title} — Ch {c.number}: {c.title}
                        </strong>
                        <p>{c.minutes} min read · Unlocked Chapter</p>
                      </div>
                      <ArrowRight size={15} />
                    </button>
                  ))
              )}
            </div>
          ) : (
            <div className="settings-card" style={{ textAlign: 'center', padding: 36 }}>
              <Bookmark size={24} style={{ color: 'var(--gold)', margin: '0 auto' }} />
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                You haven’t unlocked individual premium items yet. Explore Dramas or subscribe to AUREA Pass.
              </p>
            </div>
          )}
        </section>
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
      {/* 10b. User Profile */}
      <section className="profile-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <span className="avatar-circle lg" style={{ width: 64, height: 64, fontSize: 26 }}>
            A
          </span>
          <div>
            <span className="eyebrow">AUREA MEMBER · DAKAR</span>
            <h1 style={{ fontFamily: 'var(--serif)', fontSize: 34, margin: '6px 0 4px' }}>Aminata Diop</h1>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
              aminata.diop@aurea.sn · Member since 2025
            </p>
          </div>
        </div>

        <button className="btn btn-gold" onClick={() => go('premium')}>
          <Sparkles size={15} /> {hasPass ? 'AUREA Pass Active' : 'Upgrade to AUREA Pass'}
        </button>
      </section>

      <section className="stats-grid-3">
        <button className="stat-tile" onClick={() => go('premium')}>
          <span className="eyebrow">
            <Coins size={12} /> CREDIT WALLET
          </span>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 30, fontWeight: 700, margin: '10px 0 4px' }}>
            {fmt(coins)} <small style={{ fontSize: 14, color: 'var(--gold)' }}>Coins</small>
          </div>
          <small style={{ color: 'var(--text-muted)' }}>Top up via Wave or Orange Money →</small>
        </button>

        <button className="stat-tile" onClick={() => go('library')}>
          <span className="eyebrow">
            <Bookmark size={12} /> SAVED TITLES
          </span>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 30, fontWeight: 700, margin: '10px 0 4px' }}>
            {savedCount} <small style={{ fontSize: 14, color: 'var(--gold)' }}>Dramas &amp; Stories</small>
          </div>
          <small style={{ color: 'var(--text-muted)' }}>Open My Library →</small>
        </button>

        <button className="stat-tile" onClick={() => go('premium')}>
          <span className="eyebrow">
            <ShieldCheck size={12} /> MEMBERSHIP
          </span>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 30, fontWeight: 700, margin: '10px 0 4px' }}>
            {hasPass ? 'Pass' : 'Free'} <small style={{ fontSize: 14, color: 'var(--gold)' }}>{unlockedCount} unlocked</small>
          </div>
          <small style={{ color: 'var(--text-muted)' }}>Manage subscription &amp; billing →</small>
        </button>
      </section>

      <section className="settings-card">
        <div>
          <span className="eyebrow">STREAMING &amp; READING PREFERENCES</span>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 24, margin: '6px 0 0' }}>Playback &amp; Typography</h2>
        </div>

        <div className="setting-row">
          <div>
            <strong style={{ display: 'block', fontSize: 14 }}>Default Video Quality</strong>
            <small style={{ color: 'var(--text-muted)' }}>Applied automatically when starting any drama</small>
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
            <strong style={{ display: 'block', fontSize: 14 }}>Auto-Play Next Episode</strong>
            <small style={{ color: 'var(--text-muted)' }}>Show instant next-episode recommendation overlay</small>
          </div>
          <button
            className={`chip-btn ${prefs.autoPlayNext ? 'active' : ''}`}
            onClick={() => onUpdatePrefs({ autoPlayNext: !prefs.autoPlayNext })}
          >
            {prefs.autoPlayNext ? 'Enabled' : 'Disabled'}
          </button>
        </div>

        <div className="setting-row">
          <div>
            <strong style={{ display: 'block', fontSize: 14 }}>Reader Typography</strong>
            <small style={{ color: 'var(--text-muted)' }}>Default typeface for serialized stories</small>
          </div>
          <div className="chip-group">
            <button
              className={`chip-btn ${prefs.readerFont === 'serif' ? 'active' : ''}`}
              onClick={() => onUpdatePrefs({ readerFont: 'serif' })}
            >
              Editorial Serif
            </button>
            <button
              className={`chip-btn ${prefs.readerFont === 'sans' ? 'active' : ''}`}
              onClick={() => onUpdatePrefs({ readerFont: 'sans' })}
            >
              Clean Sans
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}
