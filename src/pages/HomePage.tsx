import { useEffect, useState } from 'react'
import { ArrowRight, Bookmark, BookOpen, ChevronLeft, ChevronRight, Clapperboard, Play } from 'lucide-react'
import { dramas, stories, type Drama, type Episode, type Story } from '../data'
import type { ReadProgress, WatchProgress } from '../types'
import { DramaCard, StoryPosterCard } from '../components/Shared'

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
      {/* Hero Cinéma Noir & Doré — Vidéos en vogue */}
      <section
        className="home-hero"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
      >
        <div
          key={heroDrama.id}
          className="home-hero-backdrop"
          style={{ backgroundImage: `url("${heroDrama.banner}")` }}
        />
        <div className="home-hero-inner">
          <div className="home-hero-copy">
            <span className="kicker" style={{ marginBottom: 12 }}>
              EN VOGUE · {heroDrama.genre} · {heroDrama.country}
            </span>
            <h1>{heroDrama.title}</h1>

            <div className="home-hero-meta-mobile">
              {heroDrama.genre} · {heroDrama.seasonsCount} saison{heroDrama.seasonsCount > 1 ? 's' : ''} · {heroDrama.country}
            </div>

            <p>{heroDrama.synopsis}</p>

            <div className="home-hero-actions">
              <button
                className="btn btn-hero-primary"
                onClick={() => onWatchEpisode(heroDrama, heroResume || heroDrama.episodes[0])}
              >
                <Play size={15} fill="currentColor" />
                <span className="desktop-only-block">{heroResume ? 'Reprendre' : 'Regarder'}</span>
                <span className="mobile-only-block">{heroResume ? 'Reprendre' : 'Regarder'}</span>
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

          <div className="hero-trending-bar" aria-label="Vidéos en vogue">
            <div className="hero-trending-meta">
              <span>
                EN VOGUE · 0{heroIndex + 1} / 0{trendingHeroDramas.length}
              </span>
              <div className="hero-arrows">
                <button
                  type="button"
                  aria-label="Série en vogue précédente"
                  onClick={() =>
                    setHeroIndex((i) => (i - 1 + trendingHeroDramas.length) % trendingHeroDramas.length)
                  }
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  aria-label="Série en vogue suivante"
                  onClick={() => setHeroIndex((i) => (i + 1) % trendingHeroDramas.length)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className="hero-trending-tabs">
              {trendingHeroDramas.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className={`hero-trending-tab ${idx === heroIndex ? 'active' : ''}`}
                  onClick={() => setHeroIndex(idx)}
                  aria-label={`Afficher ${item.title}`}
                >
                  <span className="hero-tab-line" />
                  <small>0{idx + 1}</small>
                  <strong>{item.title}</strong>
                </button>
              ))}
            </div>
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

      <div className="home-lower">
        {/* PARTIE 1 — VIDÉO (Séries & Dramas) */}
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

          <div className="drama-grid-4">
            {featuredDramas.map((drama) => (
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

          <div className="drama-grid-4">
            {thrillerAndRomanceDramas.map((drama) => (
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

        {/* PARTIE 2 — ÉCRITURE (Romans & Feuilletons littéraires) */}
        <section className="literary-band">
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

          <div className="stories-catalog-grid">
            {shelfStories.map((story) => (
              <StoryPosterCard key={story.id} story={story} onOpen={() => onOpenStory(story)} />
            ))}
          </div>
        </section>

        {/* Abonnement sobre Noir & Doré */}
        <section className="pass-banner">
          <div>
            <span className="kicker">{hasPass ? 'MEMBRE PREMIUM' : 'ABONNEMENT'}</span>
            <h2>Toutes vos séries et histoires sans limite</h2>
            <p>
              Séries vidéo en HD et feuilletons littéraires intégraux. Paiement simple via Wave et Orange Money.
            </p>
          </div>

          <div className="pass-banner-actions">
            <button className="btn btn-coral" onClick={() => go('premium')}>
              {hasPass ? 'Gérer mon abonnement' : 'Découvrir le Pass · 3 000 FCFA'}
            </button>
          </div>
        </section>
      </div>
    </main>
  )
}
