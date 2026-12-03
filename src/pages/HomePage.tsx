import { useEffect, useState } from 'react'
import { ArrowRight, Bookmark, BookOpen, ChevronRight, Clapperboard, Play } from 'lucide-react'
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
  const trendingHeroDramas = [
    dramas[0], // Le Poids des Héritages
    dramas[3], // La Maison de Soie
    dramas[2], // Dunes et promesses
    dramas[4], // Minuit à Dakar
    dramas[1], // Les Héritiers de Dakar
  ].filter(Boolean)

  const [heroIndex, setHeroIndex] = useState(0)
  const [heroPaused, setHeroPaused] = useState(false)

  useEffect(() => {
    if (heroPaused || trendingHeroDramas.length <= 1) return
    const timer = window.setInterval(() => {
      setHeroIndex((i) => (i + 1) % trendingHeroDramas.length)
    }, 8000)
    return () => window.clearInterval(timer)
  }, [heroPaused, trendingHeroDramas.length])

  const heroDrama = trendingHeroDramas[heroIndex] || dramas[0]
  const heroSaved = savedDramas.includes(heroDrama.id)
  const heroResume =
    watchProgress && watchProgress.dramaId === heroDrama.id
      ? heroDrama.episodes.find((e) => e.id === watchProgress.episodeId)
      : undefined

  const selectionDrama = dramas.find((d) => d.id === 'dunes-et-promesses') || dramas[2]
  const continueDrama = (watchProgress && dramas.find((d) => d.id === watchProgress.dramaId)) || heroDrama
  const continueEp =
    continueDrama.episodes.find((e) => e.id === watchProgress?.episodeId) ||
    continueDrama.episodes[continueDrama.episodes.length - 1]
  const continuePct = watchProgress?.percent ?? 68
  const remainingMin = Math.max(1, Math.round(continueEp.durationMinutes * (1 - continuePct / 100)))

  const continueStory = (readProgress && stories.find((s) => s.id === readProgress.storyId)) || stories[0]
  const continueChapter =
    continueStory.chapters.find((c) => c.id === readProgress?.chapterId) || continueStory.chapters[0]

  const miniStories = stories.slice(1, 4)
  const featuredDramas = dramas.slice(0, 4)
  const thrillerAndRomanceDramas = dramas.slice(4, 8)
  const shelfStories = stories.slice(0, 4)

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

            <div className="home-hero-meta-mobile">
              {heroDrama.genre} · {heroDrama.seasonsCount} saison{heroDrama.seasonsCount > 1 ? 's' : ''} · {heroDrama.country}
            </div>

            <p>{heroDrama.synopsis}</p>

            <div className="home-hero-actions">
              <button
                className="btn btn-gold btn-shine"
                onClick={() => onWatchEpisode(activeHero, heroResume || activeHero.episodes[0])}
              >
                <Play size={15} fill="currentColor" />
                <span>{heroResume ? 'Reprendre' : 'Regarder'}</span>
              </button>

              <button className="btn btn-ghost desktop-only-block" onClick={() => onOpenTrailer(heroDrama)}>
                Bande-annonce
              </button>

              <button
                className="btn btn-ghost mobile-only-block"
                onClick={() => onToggleSaveDrama(heroDrama.id)}
              >
                <Bookmark size={14} fill={heroSaved ? 'currentColor' : 'none'} />
                {heroSaved ? 'Dans ma liste' : '+ Ma liste'}
              </button>
            </div>
          </div>

          <div className="hero-dots-minimal" aria-label="Séries en vogue">
            {trendingHeroDramas.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={idx === heroIndex ? 'active' : ''}
                onClick={() => setHeroIndex(idx)}
                title={item.title}
                aria-label={`Afficher ${item.title}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Bande éditoriale haute */}
      <section className="home-split-band">
        <button className="selection-card" onClick={() => onOpenDrama(selectionDrama)}>
          <div>
            <span className="kicker">SÉLECTION DE LA RÉDACTION</span>
            <h2>{selectionDrama.title}</h2>
            <p>{selectionDrama.synopsis}</p>
            <span className="selection-link">
              Découvrir la série <ArrowRight size={14} />
            </span>
          </div>

          <div className="selection-thumb">
            <img src={selectionDrama.image} alt={selectionDrama.title} />
          </div>
        </button>

        <div className="right-stack">
          <div>
            <div className="block-head">
              <h3>Continuer le visionnage</h3>
            </div>

            <button className="continue-inline" onClick={() => onWatchEpisode(continueDrama, continueEp)}>
              <div className="continue-inline-thumb">
                <img src={continueEp.image} alt={continueDrama.title} />
                <span className="continue-inline-play">
                  <Play size={12} fill="currentColor" style={{ marginLeft: 1 }} />
                </span>
              </div>

              <div className="continue-inline-meta">
                <strong>{continueDrama.title}</strong>
                <small>Vidéo · S1 Épisode {continueEp.number}</small>
                <div className="progress-line-row">
                  <span className="progress-track">
                    <i style={{ width: `${continuePct}%` }} />
                  </span>
                  <span className="desktop-only-block" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {Math.round(continuePct)} %
                  </span>
                  <span className="mobile-only-block" style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                    {remainingMin} min restantes
                  </span>
                </div>
              </div>
            </button>
          </div>

          <div>
            <div className="block-head">
              <h3>Lecture en cours &amp; feuilletons</h3>
              <button onClick={() => go('stories')}>
                Tout voir <ArrowRight size={13} />
              </button>
            </div>

            <div className="stories-mini-row">
              {miniStories.map((story) => (
                <button key={story.id} className="story-tile-card" onClick={() => onOpenStory(story)}>
                  <img src={story.banner} alt={story.title} loading="lazy" />
                  <span>{story.title}</span>
                </button>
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
            <div>
              <span className="eyebrow">
                <Clapperboard size={13} /> PARTIE VIDÉO · SÉRIES &amp; DRAMAS
              </span>
              <h2 style={{ marginTop: 6 }}>Dramas à la une</h2>
              <p className="universe-subtitle">
                Séries originales tournées en HD · Premiers épisodes en accès gratuit.
              </p>
            </div>
            <button className="view-all-link" onClick={() => go('dramas')}>
              Toutes les séries ({dramas.length}) <ChevronRight size={14} />
            </button>
          </div>

          <div className="drama-grid-4 reveal-stagger">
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
            <div>
              <span className="eyebrow">
                <Clapperboard size={13} /> POLARS, THRILLERS &amp; ROMANCES
              </span>
              <h2 style={{ marginTop: 6 }}>Nouvelles créations vidéo</h2>
            </div>
            <button className="view-all-link" onClick={() => go('dramas')}>
              Explorer le catalogue <ChevronRight size={14} />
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
            <div>
              <span className="eyebrow">
                <BookOpen size={13} /> PARTIE ÉCRITURE · FEUILLETONS LITTÉRAIRES
              </span>
              <h2 style={{ marginTop: 6 }}>Histoires à lire</h2>
              <p className="universe-subtitle">
                Romans en chapitres sur papier ivoire · 3 premiers chapitres gratuits par œuvre.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <button
                className="btn btn-outline-accent btn-sm"
                onClick={() => onContinueReading(continueStory, continueChapter.id)}
              >
                <BookOpen size={13} /> Reprendre : Ch. {continueChapter.number}
              </button>
              <button className="view-all-link" onClick={() => go('stories')}>
                Toutes les histoires ({stories.length}) <ChevronRight size={14} />
              </button>
            </div>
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
            <span className="kicker">{hasPass ? 'MEMBRE PREMIUM' : 'ABONNEMENT'}</span>
            <h2>Toutes vos séries et histoires sans limite</h2>
            <p>
              Séries vidéo en HD et feuilletons littéraires intégraux. Paiement simple via Wave et Orange Money.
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
