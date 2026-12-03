import { useEffect, useState } from 'react'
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
import { DramaCard, DramaTitle, StoryPosterCard, Reveal } from '../components/Shared'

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
  const [heroPaused, setHeroPaused] = useState(false)

  useEffect(() => {
    if (heroPaused) return
    const timer = window.setInterval(() => {
      setHeroIndex((i) => (i + 1) % heroSlides.length)
    }, 9000)
    return () => window.clearInterval(timer)
  }, [heroPaused, heroSlides.length])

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
  const spotlightDrama = dramas[3] // Minuit à Dakar
  const curatedThree = [dramas[5], dramas[6], dramas[7]]

  return (
    <main>
      {/* 1 & 2. Hero Cinéma Vivant */}
      <Reveal delay={0.05} className="reveal-hero">
        <section
          className="hero"
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
        >
          <div
            key={activeHero.id}
            className="hero-backdrop"
            style={{ backgroundImage: `url("${activeHero.banner}")` }}
          />
          <div className="ambient-glow" style={{ top: '-12%', left: '-10%', width: '520px', height: '520px', background: 'radial-gradient(circle, rgba(214, 178, 101, 0.18), transparent 70%)' }} />
          <div className="ambient-glow" style={{ bottom: '-8%', right: '-14%', width: '640px', height: '640px', background: 'radial-gradient(circle, rgba(41, 197, 255, 0.12), transparent 70%)' }} />
          <div className="hero-inner">
            <div className="hero-content">
              <span className="eyebrow eyebrow-rule pulse-badge">{activeHero.subtitle}</span>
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
                className="btn btn-gold btn-shine"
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
      </Reveal>

      <div className="home-body">
        {/* Tendances (4 affiches 16:9 épurées) */}
        <Reveal delay={0.18} className="reveal-section">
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

          <div className="drama-grid-4 reveal-stagger">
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
        </Reveal>

        {/* Spotlight Éditorial Asymétrique (Casse le rythme des grilles) */}
        <Reveal delay={0.32} className="reveal-section">
        <section className="editorial-spotlight">
          <button
            className="spotlight-frame"
            onClick={() => onOpenDrama(spotlightDrama)}
            aria-label={`Découvrir ${spotlightDrama.title}`}
          >
            <img src={spotlightDrama.banner} alt={spotlightDrama.title} loading="lazy" />
          </button>

          <div className="spotlight-copy">
            <span className="eyebrow eyebrow-rule">SÉLECTION DE LA SEMAINE</span>
            <h2>
              <DramaTitle drama={spotlightDrama} />
            </h2>
            <p className="spotlight-quote">« {spotlightDrama.trailerTagline} »</p>
            <p className="spotlight-synopsis">{spotlightDrama.synopsis}</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button className="btn btn-gold btn-shine btn-sm" onClick={() => onWatchEpisode(spotlightDrama, spotlightDrama.episodes[0])}>
                <Play size={14} fill="currentColor" /> Lancer l’épisode 1
              </button>
            <button className="btn btn-ghost btn-sm" onClick={() => onOpenDrama(spotlightDrama)}>
              Fiche de la série <ArrowRight size={14} />
            </button>
            </div>
          </div>
          </section>
        </Reveal>

        {/* Reprendre */}
        {(continueDrama && continueEp) || (continueStory && continueChapter) ? (
          <Reveal delay={0.44} className="reveal-section">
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

            <div className="continue-grid reveal-stagger">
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
          </Reveal>
        ) : null}

        {/* Sélection 3 colonnes panoramiques */}
        <Reveal delay={0.56} className="reveal-section">
        <section>
          <div className="section-head">
            <div className="section-title-row">
              <Clapperboard size={18} />
              <h2>Acclamées par la critique</h2>
            </div>
            <button className="view-all-link" onClick={() => go('dramas')}>
              Explorer le catalogue <ChevronRight size={15} />
            </button>
          </div>

          <div className="drama-grid-3 reveal-stagger">
            {curatedThree.map((drama) => (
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
        </Reveal>

        {/* Étagère Littéraire (20-30% — Couvertures plein format sans boîtes grises) */}
        <Reveal delay={0.68} className="reveal-section">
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

          <div className="stories-shelf-grid reveal-stagger">
            {stories.slice(0, 4).map((story) => (
              <StoryPosterCard key={story.id} story={story} onOpen={() => onOpenStory(story)} />
            ))}
          </div>
        </section>
        </Reveal>

        {/* Bandeau Pass AUREA */}
        <Reveal delay={0.8} className="reveal-section">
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
            <button className="btn btn-gold btn-shine" onClick={() => go('premium')}>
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
        </Reveal>
      </div>
    </main>
  )
}
