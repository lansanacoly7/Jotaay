import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  LockKeyhole,
  Maximize,
  MessageSquareText,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { dramas, videoQualities, type Drama, type Episode, type VideoQuality } from '../data'
import type { WatchProgress } from '../types'
import { DramaCard } from '../components/Shared'
import { ErrorPanel, SkeletonBlock } from '../components/States'

export function DramaDetailPage({
  drama,
  savedDramas,
  unlockedIds,
  hasPass,
  watchProgress,
  episodeProgressMap,
  onToggleSaveDrama,
  onSelectEpisode,
  onOpenTrailer,
  onOpenDrama,
  go,
}: {
  drama: Drama
  savedDramas: string[]
  unlockedIds: string[]
  hasPass: boolean
  watchProgress: WatchProgress | null
  episodeProgressMap: Record<string, number>
  onToggleSaveDrama: (id: string) => void
  onSelectEpisode: (d: Drama, ep: Episode) => void
  onOpenTrailer: (d: Drama) => void
  onOpenDrama: (d: Drama) => void
  go: (path: string) => void
}) {
  const [season, setSeason] = useState(1)
  const saved = savedDramas.includes(drama.id)
  const resumeEp =
    watchProgress && watchProgress.dramaId === drama.id
      ? drama.episodes.find((e) => e.id === watchProgress.episodeId)
      : undefined
  const avgDuration = drama.episodes[0]?.durationMinutes ?? 50

  return (
    <main>
      {/* Screen 3 Hero */}
      <section className="drama-detail-hero" style={{ backgroundImage: `url("${drama.banner}")` }}>
        <div className="drama-detail-copy">
          <span className="kicker" style={{ color: '#c4b8b0' }}>{drama.subtitle}</span>
          <h1>{drama.title}</h1>

          <div className="meta-line">
            <span>{drama.genre}</span>
            <span>|</span>
            <span>{drama.year}</span>
            <span>|</span>
            <span className="age-box">{drama.ageRating}</span>
            <span>|</span>
            <span>{avgDuration} min/épisode</span>
          </div>

          <p style={{ margin: '0 0 14px', fontSize: 14, lineHeight: 1.58, color: '#ddd6cf' }}>
            {drama.synopsis}
          </p>

          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 20, lineHeight: 1.6 }}>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Avec : </span>
              {drama.cast.join(', ')}
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Genre : </span>
              {drama.genre}
            </div>
          </div>

          <div className="home-hero-actions">
            <button className="btn btn-coral" onClick={() => onSelectEpisode(drama, resumeEp || drama.episodes[0])}>
              <Play size={14} fill="currentColor" />
              {resumeEp ? `Reprendre l’épisode ${resumeEp.number}` : 'Regarder l’épisode 1'}
            </button>

            <button className="btn btn-ghost" onClick={() => onOpenTrailer(drama)}>
              <Play size={13} fill="currentColor" /> Bande-annonce
            </button>

            <button
              className="btn btn-ghost"
              style={saved ? { borderColor: 'var(--coral)', color: 'var(--coral)' } : undefined}
              onClick={() => onToggleSaveDrama(drama.id)}
            >
              <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} />
              {saved ? 'Dans ma liste' : 'Ajouter à ma liste'}
            </button>
          </div>
        </div>
      </section>

      {/* Screen 3 Episodes Table */}
      <section className="drama-detail-section">
        <div className="season-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <strong style={{ fontFamily: 'var(--serif)', fontSize: 22 }}>Saison</strong>
            <select
              className="season-select"
              value={season}
              onChange={(e) => setSeason(Number(e.target.value))}
              aria-label="Sélectionner une saison"
            >
              {Array.from({ length: drama.seasonsCount }, (_, i) => i + 1).map((s) => (
                <option key={s} value={s}>
                  Saison {s}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button
              className="view-all-link"
              onClick={() => go(`episodes/${drama.id}`)}
            >
              Vue détaillée <ArrowRight size={13} />
            </button>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {drama.episodes.length} épisodes
            </span>
          </div>
        </div>

        <div>
          {drama.episodes.map((ep) => {
            const isUnlocked = hasPass || ep.free || unlockedIds.includes(ep.id)
            const pct = episodeProgressMap[ep.id] || 0
            const watchedMin = Math.round((pct / 100) * ep.durationMinutes)
            const statusText =
              pct >= 100 ? 'Vu' : pct > 0 ? `${watchedMin} min / ${ep.duration}` : 'Non commencé'

            return (
              <button key={ep.id} className="episode-row-ref" onClick={() => onSelectEpisode(drama, ep)}>
                <div className="episode-row-thumb">
                  <img src={ep.image} alt={ep.title} loading="lazy" />
                </div>

                <div className="episode-row-text">
                  <strong>
                    {ep.number}. {ep.title}
                  </strong>
                  <p>{ep.synopsis}</p>
                </div>

                <span className="ep-dur-col" style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  {ep.duration}
                </span>

                <div className="ep-prog-col">
                  <div className="progress-track" style={{ marginBottom: 6 }}>
                    <i style={{ width: `${pct}%` }} />
                  </div>
                  <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{statusText}</span>
                </div>

                <div>
                  {ep.free ? (
                    <span className="badge-pill outline">Gratuit</span>
                  ) : isUnlocked ? (
                    <span className="badge-pill coral">{hasPass ? 'Pass' : 'Débloqué'}</span>
                  ) : (
                    <span className="badge-pill burgundy">Premium</span>
                  )}
                </div>

                <Play size={14} fill="currentColor" style={{ color: 'var(--ivory)', justifySelf: 'end' }} />
              </button>
            )
          })}
        </div>

        <section style={{ marginTop: 64 }}>
          <div className="section-head">
            <h2>À découvrir ensuite</h2>
          </div>
          <div className="drama-grid-4">
            {dramas
              .filter((d) => d.id !== drama.id)
              .slice(0, 4)
              .map((d) => (
                <DramaCard
                  key={d.id}
                  drama={d}
                  compact
                  saved={savedDramas.includes(d.id)}
                  onToggleSave={() => onToggleSaveDrama(d.id)}
                  onOpen={() => onOpenDrama(d)}
                />
              ))}
          </div>
        </section>
      </section>
    </main>
  )
}

export function DramaEpisodesPage({
  drama,
  unlockedIds,
  hasPass,
  watchProgress,
  episodeProgressMap,
  onSelectEpisode,
  go,
}: {
  drama: Drama
  unlockedIds: string[]
  hasPass: boolean
  watchProgress: WatchProgress | null
  episodeProgressMap: Record<string, number>
  onSelectEpisode: (d: Drama, ep: Episode) => void
  go: (path: string) => void
}) {
  const [season, setSeason] = useState(1)
  const resumeEp =
    (watchProgress && watchProgress.dramaId === drama.id
      ? drama.episodes.find((e) => e.id === watchProgress.episodeId)
      : undefined) ||
    drama.episodes.find((e) => (episodeProgressMap[e.id] || 0) < 100 && (episodeProgressMap[e.id] || 0) > 0) ||
    drama.episodes[Math.min(2, drama.episodes.length - 1)]

  return (
    <main className="split-episodes-layout">
      {/* Screen 5 Left Poster Column */}
      <aside className="split-poster-col">
        <button className="checkout-back-btn" style={{ marginBottom: 14 }} onClick={() => go(`drama/${drama.id}`)}>
          <ArrowLeft size={14} /> Fiche de la série
        </button>

        <div className="split-poster-art">
          <img src={drama.image} alt={drama.title} />
        </div>

        <h1 style={{ fontFamily: 'var(--serif)', fontSize: 34, lineHeight: 1.06, margin: '0 0 8px', color: 'var(--ivory)' }}>
          {drama.title}
        </h1>
        <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 12 }}>
          Série · {drama.genre} · {drama.country}
        </div>
        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.55, margin: '0 0 18px' }}>
          {drama.synopsis}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Saison</span>
          <select
            className="season-select"
            style={{ flex: 1 }}
            value={season}
            onChange={(e) => setSeason(Number(e.target.value))}
          >
            {Array.from({ length: drama.seasonsCount }, (_, i) => i + 1).map((s) => (
              <option key={s} value={s}>
                Saison {s}
              </option>
            ))}
          </select>
        </div>

        <button
          className="btn btn-coral"
          style={{ width: '100%' }}
          onClick={() => onSelectEpisode(drama, resumeEp)}
        >
          <Play size={14} fill="currentColor" /> Reprendre la série
        </button>
      </aside>

      {/* Screen 5 Right Episode Stack */}
      <section>
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ fontFamily: 'var(--sans)', fontSize: 24, margin: '0 0 4px' }}>Épisodes</h2>
          <small style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Saison {season} — {drama.episodes.length} épisodes
          </small>
        </div>

        <div>
          {drama.episodes.map((ep) => {
            const isNext = ep.id === resumeEp.id
            const isUnlocked = hasPass || ep.free || unlockedIds.includes(ep.id)
            const pct = episodeProgressMap[ep.id] || 0
            const progressLabel =
              pct >= 100 ? 'Vu à 100 %' : pct > 0 ? `Repris à ${pct} %` : ''

            return (
              <button
                key={ep.id}
                className={`episode-row-ref ${isNext ? 'is-next' : ''}`}
                style={{ gridTemplateColumns: '152px minmax(0, 1fr) 104px' }}
                onClick={() => onSelectEpisode(drama, ep)}
              >
                <div className="episode-row-thumb">
                  <img src={ep.image} alt={ep.title} loading="lazy" />
                </div>

                <div className="episode-row-text">
                  <strong>
                    Épisode {ep.number} — {ep.title}
                  </strong>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{ep.duration}</div>
                  <p>{ep.synopsis}</p>
                  {pct > 0 && (
                    <div className="progress-line-row" style={{ marginTop: 8, maxWidth: 260 }}>
                      <span className="progress-track">
                        <i style={{ width: `${pct}%` }} />
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {progressLabel}
                      </span>
                    </div>
                  )}
                </div>

                <div style={{ justifySelf: 'end' }}>
                  {isNext ? (
                    <span className="badge-pill coral">À suivre</span>
                  ) : ep.free ? (
                    <span className="badge-pill outline">Gratuit</span>
                  ) : isUnlocked ? (
                    <span className="badge-pill coral">{hasPass ? 'Pass' : 'Débloqué'}</span>
                  ) : (
                    <span className="badge-pill burgundy">Premium</span>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </section>
    </main>
  )
}

const formatClock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds))
  const m = Math.floor(s / 60)
  const rem = s % 60
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`
}

type WatchPageProps = {
  drama?: Drama | null
  episode?: Episode | null
  unlockedIds: string[]
  hasPass: boolean
  defaultQuality: VideoQuality
  autoPlayNext: boolean
  episodeProgressMap: Record<string, number>
  onSaveProgress: (dramaId: string, episodeId: string, percent: number, seconds: number) => void
  onRequestUnlock: (drama: Drama, ep: Episode) => void
  onSelectEpisode: (d: Drama, ep: Episode) => void
  go: (path: string) => void
}

export function WatchPage(props: WatchPageProps) {
  const [status, setStatus] = useState<'loading' | 'ready'>('loading')
  const [reloadKey, setReloadKey] = useState(0)
  const drama = props.drama
  const episode = props.episode
  const hasContent = Boolean(drama && episode)

  useEffect(() => {
    if (!hasContent) return
    setStatus('loading')
    // Local catalog data is instant, but a short skeleton keeps navigation calm and covers slow devices.
    const timer = window.setTimeout(() => setStatus('ready'), 320)
    return () => window.clearTimeout(timer)
  }, [hasContent, drama?.id, episode?.id, reloadKey])

  if (!drama || !episode) {
    return (
      <main className="media-state-shell">
        <ErrorPanel
          title="Épisode introuvable"
          message="Cet épisode n’existe pas ou a été retiré du catalogue. Vérifiez le lien ou revenez à la liste des séries."
          onRetry={() => window.location.reload()}
          extra={
            <button className="btn btn-ghost btn-sm" onClick={() => props.go('dramas')}>
              <ArrowLeft size={14} /> Retour au catalogue
            </button>
          }
        />
      </main>
    )
  }

  if (status === 'loading') {
    return (
      <main className="media-state-shell" role="status" aria-live="polite">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <SkeletonBlock width={74} height={14} />
          <SkeletonBlock width={220} height={20} />
        </div>
        <div className="watch-player-grid" style={{ marginTop: 18 }}>
          <div>
            <span className="skeleton-block media-skeleton-player" style={{ display: 'block' }} />
            <SkeletonBlock width="55%" height={22} style={{ marginTop: 20 }} />
            <SkeletonBlock width="85%" height={13} style={{ marginTop: 10 }} />
            <SkeletonBlock width="70%" height={13} style={{ marginTop: 8 }} />
          </div>
          <aside className="media-skeleton-sidebar">
            <SkeletonBlock width="45%" height={18} />
            {[0, 1, 2].map((row) => (
              <div key={row} className="media-skeleton-row">
                <SkeletonBlock height={58} radius={10} />
                <div style={{ display: 'grid', gap: 8 }}>
                  <SkeletonBlock width="38%" height={11} />
                  <SkeletonBlock width="82%" height={14} />
                  <SkeletonBlock width="50%" height={11} />
                </div>
              </div>
            ))}
          </aside>
        </div>
        <span className="sr-only">Préparation de l’épisode…</span>
      </main>
    )
  }

  return <WatchPageContent {...props} drama={drama} episode={episode} />
}

function WatchPageContent({
  drama,
  episode,
  unlockedIds,
  hasPass,
  defaultQuality,
  autoPlayNext,
  episodeProgressMap,
  onSaveProgress,
  onRequestUnlock,
  onSelectEpisode,
  go,
}: WatchPageProps & { drama: Drama; episode: Episode }) {
  const isUnlocked = hasPass || episode.free || unlockedIds.includes(episode.id)
  const stageRef = useRef<HTMLDivElement>(null)

  const initialPct = episodeProgressMap[episode.id] ?? 45
  const [playing, setPlaying] = useState(isUnlocked)
  const [muted, setMuted] = useState(false)
  const [percent, setPercent] = useState(initialPct)
  const [quality, setQuality] = useState<VideoQuality>(defaultQuality)
  const [qualityMenuOpen, setQualityMenuOpen] = useState(false)
  const [episodesOpen, setEpisodesOpen] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [captionsOn, setCaptionsOn] = useState(true)

  const epIndex = drama.episodes.findIndex((e) => e.id === episode.id)
  const prevEp = drama.episodes[epIndex - 1]
  const nextEp = drama.episodes[epIndex + 1]

  useEffect(() => {
    const startPct = episodeProgressMap[episode.id] ?? 18
    setPercent(startPct)
    setPlaying(isUnlocked)
    setQualityMenuOpen(false)
  }, [drama.id, episode.id, isUnlocked])

  // Restore the saved progress once per episode, including after a server/library hydration.
  const restoredKeyRef = useRef('')
  useEffect(() => {
    const key = `${drama.id}:${episode.id}`
    if (restoredKeyRef.current === key) return
    const stored = episodeProgressMap[episode.id]
    if (stored === undefined) return
    restoredKeyRef.current = key
    setPercent(Math.max(0, Math.min(100, stored)))
  }, [drama.id, episode.id, episodeProgressMap])

  useEffect(() => {
    if (!playing || !isUnlocked) return
    const interval = window.setInterval(() => {
      setPercent((prev) => {
        const next = Math.min(100, prev + 0.55)
        const sec = (next / 100) * episode.durationSeconds
        onSaveProgress(drama.id, episode.id, next, sec)
        if (next >= 100) {
          setPlaying(false)
        }
        return next
      })
    }, 800)
    return () => window.clearInterval(interval)
  }, [playing, isUnlocked, drama.id, episode.id, episode.durationSeconds, onSaveProgress])

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const toggleFullscreen = async () => {
    if (!stageRef.current) return
    try {
      if (!document.fullscreenElement) {
        await stageRef.current.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      setIsFullscreen((v) => !v)
    }
  }

  const jumpSeconds = (delta: number) => {
    if (!isUnlocked) return
    const deltaPct = (delta / episode.durationSeconds) * 100
    const next = Math.max(0, Math.min(100, percent + deltaPct))
    setPercent(next)
    onSaveProgress(drama.id, episode.id, next, (next / 100) * episode.durationSeconds)
  }

  const currentSeconds = (percent / 100) * episode.durationSeconds
  const showUpNext = isUnlocked && nextEp && percent >= 88
  const shortQuality = quality.includes('1080p') ? 'HD' : quality

  return (
    <main className="watch-shell">
      {/* Screen 4 Top Breadcrumb */}
      <div className="watch-breadcrumb" style={{ maxWidth: 'var(--max-width)', margin: '0 auto' }}>
        <button onClick={() => go(`drama/${drama.id}`)}>
          <ArrowLeft size={16} />
          <span style={{ fontFamily: 'var(--serif)', fontSize: 19 }}>{drama.title}</span>
        </button>
        <span style={{ color: 'var(--border-strong)' }}>|</span>
        <span style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
          Saison 1, Épisode {episode.number} · {episode.title}
        </span>
      </div>

      {/* Screen 4 Player + Right Sidebar */}
      <div className="watch-player-grid">
        <div>
          <div className="player-stage" ref={stageRef}>
            <div
              className={`player-visual ${playing && isUnlocked ? 'is-playing' : ''} ${!isUnlocked ? 'is-locked' : ''}`}
              style={{ backgroundImage: `url("${episode.image}")` }}
            />
            <div className="player-vignette" />

            {!isUnlocked ? (
              <div className="player-lock-gate">
                <span
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    background: 'var(--burgundy-soft)',
                    border: '1px solid rgba(224, 99, 84, 0.45)',
                    display: 'grid',
                    placeItems: 'center',
                    color: 'var(--coral)',
                  }}
                >
                  <LockKeyhole size={20} />
                </span>
                <h2>
                  Épisode {episode.number} : {episode.title}
                </h2>
                <p>
                  Débloquez cet épisode pour {episode.price} crédits — ou profitez de tout le catalogue avec l’accès mensuel.
                </p>
                <button className="btn btn-coral" onClick={() => onRequestUnlock(drama, episode)}>
                  Débloquer ({episode.price} crédits)
                </button>
              </div>
            ) : (
              <>
                <button
                  className="player-center-btn"
                  style={{ opacity: playing ? 0.12 : 0.92, transition: 'opacity 0.25s' }}
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Mettre en pause' : 'Lire l’épisode'}
                >
                  {playing ? (
                    <Pause size={24} fill="currentColor" />
                  ) : (
                    <Play size={24} fill="currentColor" style={{ marginLeft: 3 }} />
                  )}
                </button>

                {captionsOn && <div className="player-subtitle">{episode.previewCue}</div>}

                {showUpNext && (
                  <div className="up-next-overlay">
                    <span className="kicker">ÉPISODE SUIVANT</span>
                    <strong>
                      Ép. {nextEp.number} · {nextEp.title}
                    </strong>
                    <small>
                      {nextEp.free || hasPass || unlockedIds.includes(nextEp.id)
                        ? autoPlayNext
                          ? 'Prêt à lancer immédiatement'
                          : 'À suivre dans la saison'
                        : `Premium · ${nextEp.price} crédits`}
                    </small>
                    <button
                      className="btn btn-coral btn-sm"
                      style={{ width: '100%' }}
                      onClick={() => onSelectEpisode(drama, nextEp)}
                    >
                      <SkipForward size={13} /> Regarder l’épisode {nextEp.number}
                    </button>
                  </div>
                )}

                <div className="player-controls-bar">
                  <button
                    className="player-icon-btn"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? 'Pause' : 'Lecture'}
                  >
                    {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
                  </button>

                  <button className="player-icon-btn" onClick={() => jumpSeconds(-10)} aria-label="Reculer 10 secondes">
                    <RotateCcw size={15} />
                    <span style={{ fontSize: 10.5, fontWeight: 700 }}>10</span>
                  </button>

                  <span className="player-time">
                    {formatClock(currentSeconds)} / {episode.duration.replace(' min', ':00')}
                  </span>

                  <div
                    className="player-scrubber"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect()
                      const next = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
                      setPercent(next)
                      onSaveProgress(drama.id, episode.id, next, (next / 100) * episode.durationSeconds)
                    }}
                  >
                    <div className="player-scrubber-fill" style={{ width: `${percent}%` }} />
                  </div>

                  <button className="player-icon-btn" onClick={() => setMuted((m) => !m)} aria-label="Son">
                    {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  </button>

                  <button
                    className="player-icon-btn"
                    style={{ color: captionsOn ? 'var(--ivory)' : 'var(--text-muted)' }}
                    onClick={() => setCaptionsOn((v) => !v)}
                    aria-label="Sous-titres"
                  >
                    <MessageSquareText size={16} />
                  </button>

                  <span className="desktop-only-block" style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                    Français (VO) <ChevronDown size={11} style={{ verticalAlign: 'middle' }} />
                  </span>

                  <div className="quality-picker">
                    <button
                      className="quality-trigger"
                      onClick={() => setQualityMenuOpen((o) => !o)}
                      aria-label="Qualité vidéo"
                    >
                      {shortQuality}
                    </button>
                    {qualityMenuOpen && (
                      <div className="quality-menu">
                        {videoQualities.map((q) => (
                          <button
                            key={q}
                            className={quality === q ? 'selected' : ''}
                            onClick={() => {
                              setQuality(q)
                              setQualityMenuOpen(false)
                            }}
                          >
                            <span>{q}</span>
                            {quality === q && <Check size={12} />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button className="player-icon-btn" onClick={toggleFullscreen} aria-label="Plein écran">
                    {isFullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
                  </button>
                </div>
              </>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 16,
              padding: '20px 2px',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <h1 style={{ fontFamily: 'var(--serif)', fontSize: 25, margin: '0 0 6px', color: 'var(--ivory)' }}>
                Épisode {episode.number} · {episode.title}
              </h1>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)', maxWidth: 640 }}>
                {episode.synopsis}
              </p>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                className="btn btn-ghost btn-sm"
                disabled={!prevEp}
                onClick={() => prevEp && onSelectEpisode(drama, prevEp)}
              >
                <SkipBack size={13} /> Précédent
              </button>
              <button
                className="btn btn-coral btn-sm"
                disabled={!nextEp}
                onClick={() => nextEp && onSelectEpisode(drama, nextEp)}
              >
                Suivant <SkipForward size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* Right Episode Sidebar */}
        <aside>
          <button
            type="button"
            onClick={() => setEpisodesOpen((open) => !open)}
            aria-expanded={episodesOpen}
            style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'transparent',
              border: 0,
              padding: 0,
              color: 'inherit',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            <div>
              <strong style={{ display: 'block', fontSize: 18 }}>Épisodes</strong>
              <small style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Saison 1 ({drama.episodes.length} épisodes)
              </small>
            </div>
            <ChevronDown
              size={16}
              style={{
                color: 'var(--text-secondary)',
                transform: episodesOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                transition: 'transform 0.22s var(--ease)',
              }}
            />
          </button>

          {episodesOpen && <div className="player-sidebar-list">
            {drama.episodes.map((ep, idx) => {
              const epUnlocked = hasPass || ep.free || unlockedIds.includes(ep.id)
              const current = ep.id === episode.id
              const isFollowing = nextEp && ep.id === nextEp.id

              return (
                <button
                  key={ep.id}
                  className={`player-ep-card ${current ? 'active' : ''}`}
                  onClick={() => onSelectEpisode(drama, ep)}
                >
                  <div className="player-ep-thumb-wrap">
                    <img src={ep.image} alt={ep.title} />
                    {current && (
                      <span className="player-ep-play-badge">
                        <Play size={10} fill="currentColor" style={{ marginLeft: 1 }} />
                      </span>
                    )}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Épisode {ep.number}</div>
                    <strong style={{ display: 'block', fontSize: 13.5, color: 'var(--ivory)', margin: '2px 0' }}>
                      {ep.title}
                    </strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <small style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{ep.duration}</small>
                      {!epUnlocked && <LockKeyhole size={11} style={{ color: 'var(--coral)' }} />}
                    </div>
                    {isFollowing && idx > 0 && (
                      <span className="badge-pill coral" style={{ marginTop: 6, padding: '2px 8px', fontSize: 10.5 }}>
                        Suivant
                      </span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>}
        </aside>
      </div>
    </main>
  )
}
