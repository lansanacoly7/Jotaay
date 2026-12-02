import { useState } from 'react'
import {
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
  const originalsDramas = [dramas[0], dramas[5], dramas[6], dramas[7]]

  return (
    <main>
      {/* 1 & 2. Hero cinématographique épuré */}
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
              <span>{activeHero.episodes.length} épisodes</span>
              <span className="quality-tag">{activeHero.qualityBadge}</span>
            </div>
            <p className="hero-desc">{activeHero.synopsis}</p>

            <div className="hero-actions">
              <button
                className="btn btn-gold"
                onClick={() => onWatchEpisode(activeHero, heroResume || activeHero.episodes[0])}
              >
                <Play size={15} fill="currentColor" />
                {heroResume ? `Reprendre l’épisode ${heroResume.number}` : 'Regarder l’épisode 1'}
              </button>

              <button className="btn btn-ghost" onClick={() => onOpenTrailer(activeHero)}>
                <PlayCircle size={16} /> Bande-annonce
              </button>

              <button
                className="btn btn-ghost btn-square"
                style={heroSaved ? { borderColor: 'var(--gold)', color: 'var(--gold)' } : undefined}
                onClick={() => onToggleSaveDrama(activeHero.id)}
                aria-label={heroSaved ? 'Retirer de ma bibliothèque' : 'Ajouter à ma bibliothèque'}
              >
                <Bookmark size={16} fill={heroSaved ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          <div className="hero-controls" aria-label="Carrousel des séries à la une">
            <span className="hero-counter">0{heroIndex + 1} / 04</span>
            <div className="hero-dots">
              {heroSlides.map((slide, idx) => (
                <button
                  key={slide.id}
                  className={idx === heroIndex ? 'active' : ''}
                  onClick={() => setHeroIndex(idx)}
                  aria-label={`Afficher ${slide.title} ${slide.titleAccent ?? ''}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="home-body">
        {/* Tendances (4 cartes 16:9 épurées) */}
        <section>
          <div className="section-head">
            <div className="section-title-row">
              <TrendingUp size={18} />
              <h2>Tendances du moment</h2>
            </div>
            <button className="view-all-link" onClick={() => go('dramas')}>
              Toutes les séries <ChevronRight size={15} />
            </button>
          </div>

          <div className="drama-grid-4">
            {trendingDramas.map((drama) => (
              <DramaCard
                key={drama.id}
                drama={drama}
                compact
                saved={savedDramas.includes(drama.id)}
                onToggleSave={() => onToggleSaveDrama(drama.id)}
                onOpen={() => onOpenDrama(drama)}
              />
            ))}
          </div>
        </section>

        {/* Reprendre (Duo minimaliste) */}
        {(continueDrama && continueEp) || (continueStory && continueChapter) ? (
          <section>
            <div className="section-head">
              <div className="section-title-row">
                <PlayCircle size={18} />
                <h2>Reprendre</h2>
              </div>
              <button className="view-all-link" onClick={() => go('library')}>
                Ma bibliothèque <ChevronRight size={15} />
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
                    <span className="eyebrow">ÉPISODE {continueEp.number}</span>
                    <strong>
                      <DramaTitle drama={continueDrama} />
                    </strong>
                    <span>{continueEp.title}</span>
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
                    <span className="eyebrow">CHAPITRE {continueChapter.number}</span>
                    <strong>{continueStory.title}</strong>
                    <span>{continueChapter.title}</span>
                  </div>
                </button>
              )}
            </div>
          </section>
        ) : null}

        {/* Créations Originales */}
        <section>
          <div className="section-head">
            <div className="section-title-row">
              <Clapperboard size={18} />
              <h2>Créations AUREA</h2>
            </div>
            <button className="view-all-link" onClick={() => go('dramas')}>
              Explorer le catalogue <ChevronRight size={15} />
            </button>
          </div>

          <div className="drama-grid-4">
            {originalsDramas.map((drama) => (
              <DramaCard
                key={drama.id}
                drama={drama}
                compact
                saved={savedDramas.includes(drama.id)}
                onToggleSave={() => onToggleSaveDrama(drama.id)}
                onOpen={() => onOpenDrama(drama)}
              />
            ))}
          </div>
        </section>

        {/* Histoires en feuilleton (20-30%) */}
        <section>
          <div className="section-head">
            <div className="section-title-row">
              <BookOpen size={18} />
              <h2>Histoires en feuilleton</h2>
            </div>
            <button className="view-all-link" onClick={() => go('stories')}>
              Toutes les histoires <ChevronRight size={15} />
            </button>
          </div>

          <div className="stories-showcase-grid">
            {stories.slice(0, 4).map((story) => (
              <StoryShowcaseCard key={story.id} story={story} onOpen={() => onOpenStory(story)} />
            ))}
          </div>
        </section>

        {/* Bandeau Pass AUREA */}
        <section className="pass-banner">
          <div>
            <span className="eyebrow">
              <Crown size={12} /> {hasPass ? 'PASS AUREA ACTIF' : 'ABONNEMENT'}
            </span>
            <h2>
              Toutes vos séries et histoires avec le <em>Pass AUREA</em>
            </h2>
            <p>
              Streaming illimité en 4K HDR et romans en intégralité — ou déblocage à l’unité via Wave et Orange Money.
            </p>
          </div>

          <div className="pass-banner-actions">
            <button className="btn btn-gold" onClick={() => go('premium')}>
              <Sparkles size={15} /> {hasPass ? 'Gérer mon Pass' : 'Découvrir le Pass · 3 500 FCFA'}
            </button>
            <div className="payment-badges-inline">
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
