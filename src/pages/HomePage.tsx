import { useState } from 'react'
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  ChevronRight,
  Clapperboard,
  Crown,
  Play,
  PlayCircle,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { dramas, stories, type Drama, type Episode, type Story } from '../data'
import type { ReadProgress, WatchProgress } from '../types'
import { DramaCard, DramaTitle, StoryShowcaseCard } from '../components/Shared'

export function HomePage({
  savedDramas,
  watchProgress,
  readProgress,
  hasPass,
  onToggleSaveDrama,
  onOpenDrama,
  onWatchEpisode,
  onOpenTrailer,
  onOpenStory,
  onContinueReading,
  go,
}: {
  savedDramas: string[]
  watchProgress: WatchProgress | null
  readProgress: ReadProgress | null
  hasPass: boolean
  onToggleSaveDrama: (id: string) => void
  onOpenDrama: (d: Drama) => void
  onWatchEpisode: (d: Drama, ep?: Episode) => void
  onOpenTrailer: (d: Drama) => void
  onOpenStory: (s: Story) => void
  onContinueReading: (s: Story, chapterId: string) => void
  go: (path: string) => void
}) {
  const heroSlides = dramas.slice(0, 4)
  const [heroIndex, setHeroIndex] = useState(0)
  const activeHero = heroSlides[heroIndex] || dramas[0]
  const heroSaved = savedDramas.includes(activeHero.id)

  const heroResume =
    watchProgress && watchProgress.dramaId === activeHero.id
      ? activeHero.episodes.find((e) => e.id === watchProgress.episodeId)
      : undefined

  const continueDrama = watchProgress ? dramas.find((d) => d.id === watchProgress.dramaId) : dramas[3]
  const continueEp = continueDrama
    ? continueDrama.episodes.find((e) => e.id === watchProgress?.episodeId) || continueDrama.episodes[0]
    : undefined

  const continueStory = readProgress ? stories.find((s) => s.id === readProgress.storyId) : stories[0]
  const continueChapter = continueStory
    ? continueStory.chapters.find((c) => c.id === readProgress?.chapterId) || continueStory.chapters[0]
    : undefined

  const trendingDramas = dramas.slice(1, 5)
  const moreDramas = [dramas[0], dramas[5], dramas[6], dramas[7]]

  return (
    <main>
      {/* 1 & 2. Desktop & Mobile Cinematic Hero */}
      <section className="hero" style={{ backgroundImage: `url("${activeHero.banner}")` }}>
        <div className="hero-inner">
          <div className="hero-content">
            <span className="eyebrow eyebrow-rule">{activeHero.subtitle}</span>
            <h1 className="hero-title">
              <DramaTitle drama={activeHero} />
            </h1>
            <div className="hero-meta">
              <span>{activeHero.year}</span>
              <span className="dot">·</span>
              <span>{activeHero.genre}</span>
              <span className="dot">·</span>
              <span>{activeHero.episodes.length} episodes</span>
              <span className="quality-tag">{activeHero.qualityBadge}</span>
            </div>
            <p className="hero-desc">{activeHero.synopsis}</p>

            <div className="hero-actions">
              <button
                className="btn btn-gold"
                onClick={() => onWatchEpisode(activeHero, heroResume || activeHero.episodes[0])}
              >
                <Play size={15} fill="currentColor" />
                {heroResume ? `Resume episode ${heroResume.number}` : 'Watch episode 1'}
              </button>

              <button className="btn btn-ghost" onClick={() => onOpenTrailer(activeHero)}>
                <PlayCircle size={16} /> Trailer
              </button>

              <button
                className={`btn btn-ghost btn-square`}
                style={heroSaved ? { borderColor: 'var(--gold)', color: 'var(--gold)' } : undefined}
                onClick={() => onToggleSaveDrama(activeHero.id)}
                aria-label={heroSaved ? 'Remove from My Library' : 'Save to My Library'}
              >
                <Bookmark size={16} fill={heroSaved ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          <div className="hero-controls" aria-label="Featured dramas carousel">
            <span className="hero-counter">0{heroIndex + 1} / 04</span>
            <div className="hero-dots">
              {heroSlides.map((slide, idx) => (
                <button
                  key={slide.id}
                  className={idx === heroIndex ? 'active' : ''}
                  onClick={() => setHeroIndex(idx)}
                  aria-label={`Show ${slide.title} ${slide.titleAccent ?? ''}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="home-body">
        {/* Primary Video Drama Showcase (75% platform focus) */}
        <section>
          <div className="section-head">
            <div>
              <div className="section-title-row">
                <TrendingUp size={18} />
                <h2>Trending dramas</h2>
              </div>
              <p className="section-sub">Most watched prestige series from Dakar this week</p>
            </div>
            <button className="view-all-link" onClick={() => go('dramas')}>
              View all dramas <ChevronRight size={15} />
            </button>
          </div>

          <div className="drama-grid-4">
            {trendingDramas.map((drama) => (
              <DramaCard
                key={drama.id}
                drama={drama}
                saved={savedDramas.includes(drama.id)}
                onToggleSave={() => onToggleSaveDrama(drama.id)}
                onOpen={() => onOpenDrama(drama)}
              />
            ))}
          </div>
        </section>

        {/* Seamless Resume Watching & Reading */}
        {(continueDrama && continueEp) || (continueStory && continueChapter) ? (
          <section>
            <div className="section-head">
              <div>
                <div className="section-title-row">
                  <PlayCircle size={18} />
                  <h2>Pick up where you left off</h2>
                </div>
                <p className="section-sub">Automatic playback and reading progress synced across screens</p>
              </div>
              <button className="view-all-link" onClick={() => go('library')}>
                My Library <ChevronRight size={15} />
              </button>
            </div>

            <div className="continue-grid">
              {continueDrama && continueEp && (
                <button className="resume-card" onClick={() => onWatchEpisode(continueDrama, continueEp)}>
                  <div className="resume-thumb">
                    <img src={continueEp.image} alt={continueDrama.title} />
                    <span className="resume-thumb-play">
                      <Play size={14} fill="currentColor" style={{ marginLeft: 1 }} />
                    </span>
                    <span className="resume-progress-track">
                      <i style={{ width: `${watchProgress?.percent ?? 42}%` }} />
                    </span>
                  </div>
                  <div className="resume-info">
                    <span className="eyebrow">EPISODE {continueEp.number} · {continueEp.duration}</span>
                    <strong>
                      <DramaTitle drama={continueDrama} />
                    </strong>
                    <span>{continueEp.title}</span>
                    <small>
                      Resume watching <ArrowRight size={13} />
                    </small>
                  </div>
                </button>
              )}

              {continueStory && continueChapter && (
                <button
                  className="resume-card"
                  onClick={() => onContinueReading(continueStory, continueChapter.id)}
                >
                  <div className="resume-thumb">
                    <img src={continueStory.banner} alt={continueStory.title} />
                    <span className="resume-thumb-play">
                      <BookOpen size={14} />
                    </span>
                    <span className="resume-progress-track">
                      <i style={{ width: `${readProgress?.percent ?? 35}%` }} />
                    </span>
                  </div>
                  <div className="resume-info">
                    <span className="eyebrow">CHAPTER {continueChapter.number} · {continueChapter.minutes} MIN</span>
                    <strong>{continueStory.title}</strong>
                    <span>{continueChapter.title}</span>
                    <small>
                      Continue reading <ArrowRight size={13} />
                    </small>
                  </div>
                </button>
              )}
            </div>
          </section>
        ) : null}

        {/* Second Video Drama Rail */}
        <section>
          <div className="section-head">
            <div>
              <div className="section-title-row">
                <Clapperboard size={18} />
                <h2>Originals &amp; acclaimed series</h2>
              </div>
              <p className="section-sub">First episodes free to stream · Unlock anytime with Coins or Pass</p>
            </div>
            <button className="view-all-link" onClick={() => go('dramas')}>
              Explore dramas <ChevronRight size={15} />
            </button>
          </div>

          <div className="drama-grid-4">
            {moreDramas.map((drama) => (
              <DramaCard
                key={drama.id}
                drama={drama}
                saved={savedDramas.includes(drama.id)}
                onToggleSave={() => onToggleSaveDrama(drama.id)}
                onOpen={() => onOpenDrama(drama)}
              />
            ))}
          </div>
        </section>

        {/* Written Content Spotlight (20-30% platform focus) */}
        <section>
          <div className="section-head">
            <div>
              <div className="section-title-row">
                <BookOpen size={18} />
                <h2>Serialized stories</h2>
              </div>
              <p className="section-sub">Companion novellas and original fiction with free opening chapters</p>
            </div>
            <button className="view-all-link" onClick={() => go('stories')}>
              View all stories <ChevronRight size={15} />
            </button>
          </div>

          <div className="stories-showcase-grid">
            {stories.slice(0, 4).map((story) => (
              <StoryShowcaseCard key={story.id} story={story} onOpen={() => onOpenStory(story)} />
            ))}
          </div>
        </section>

        {/* Seamless Free -> Premium Conversion Banner */}
        <section className="pass-banner">
          <div>
            <span className="eyebrow">
              <Crown size={12} /> {hasPass ? 'AUREA PASS ACTIVE' : 'SEAMLESS ACCESS'}
            </span>
            <h2>
              Unlock every drama &amp; story with <em>AUREA Pass</em>
            </h2>
            <p>
              Watch all Originals in 4K HDR, read every serialized chapter, or top up your Credit Wallet on demand with
              Wave and Orange Money.
            </p>
          </div>

          <div className="pass-banner-actions">
            <button className="btn btn-gold" onClick={() => go('premium')}>
              <Sparkles size={15} /> {hasPass ? 'Manage Membership & Coins' : 'Explore Premium · 3,500 FCFA/mo'}
            </button>
            <div className="payment-badges-inline">
              <span>Pay seamlessly with</span>
              <span className="provider-chip">
                <i className="provider-dot wave" /> Wave
              </span>
              <span className="provider-chip">
                <i className="provider-dot orange" /> Orange Money
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
