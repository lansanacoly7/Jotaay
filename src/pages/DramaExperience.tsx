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
import { DramaCard, DramaTitle, Reveal } from '../components/Shared'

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
      <Reveal delay={0.05}>
      <section className="detail-hero" style={{ backgroundImage: `url("${drama.banner}")` }}>
        <button className="back-btn" onClick={() => go('dramas')}>
          <ArrowLeft size={15} /> Séries
        </button>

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

          <div className="hero-actions">
            <button className="btn btn-gold btn-shine" onClick={() => onSelectEpisode(drama, resumeEp || drama.episodes[0])}>
              <Play size={15} fill="currentColor" />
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
      </Reveal>

      <div className="detail-body">
        <Reveal delay={0.16}>
        <section>
          <div className="episode-selector-head">
            <div>
              <span className="eyebrow">SAISON 1 · {drama.episodes.length} ÉPISODES</span>
              <h2>Épisodes</h2>
            </div>

            <div className="chip-group">
              {(['all', 'free', 'premium'] as const).map((tab) => (
                <button
                  key={tab}
                  className={`chip-btn ${filterMode === tab ? 'active' : ''}`}
                  onClick={() => setFilterMode(tab)}
                >
                  {tab === 'all' ? 'Tous' : tab === 'free' ? 'Gratuits' : 'Premium'}
                </button>
              ))}
            </select>
          </div>

          <div className="episode-list reveal-stagger">
            {filteredEpisodes.map((ep) => {
              const isUnlocked = hasPass || ep.free || unlockedIds.includes(ep.id)
              const pct = episodeProgressMap[ep.id] || 0
              return (
                <button key={ep.id} className="episode-row" onClick={() => onSelectEpisode(drama, ep)}>
                  <div className="episode-row-thumb">
                    <img src={ep.image} alt={ep.title} loading="lazy" />
                    <span className="episode-row-play">
                      {isUnlocked ? (
                        <Play size={20} fill="currentColor" style={{ color: 'var(--gold-bright)' }} />
                      ) : (
                        <LockKeyhole size={18} style={{ color: 'var(--gold)' }} />
                      )}
                    </span>
                    {pct > 0 && (
                      <span className="episode-row-progress">
                        <i style={{ width: `${pct}%` }} />
                      </span>
                    )}
                  </div>

                  <span className="episode-row-num">{String(ep.number).padStart(2, '0')}</span>

                  <div className="episode-row-body">
                    <strong>{ep.title}</strong>
                    <p>{ep.synopsis}</p>
                  </div>

                  <div className="episode-row-meta">
                    <span className="episode-duration">{ep.duration}</span>
                    {ep.free ? (
                      <span className="pill-badge free">GRATUIT</span>
                    ) : isUnlocked ? (
                      <span className="pill-badge gold">
                        {hasPass ? <Crown size={11} /> : <Check size={11} />}
                        {hasPass ? 'PASS' : 'DÉBLOQUÉ'}
                      </span>
                    ) : (
                      <span className="pill-badge gold">
                        <LockKeyhole size={11} /> {ep.price} pièces
                      </span>
                    )}
                    <ArrowRight size={15} style={{ color: 'var(--text-muted)' }} />
                  </div>
                </button>
              )
            })}
          </div>
        </section>
        </Reveal>

        <Reveal delay={0.3}>
        <section>
          <div className="section-head">
            <h2>À découvrir ensuite</h2>
          </div>
          <div className="drama-grid-4 reveal-stagger">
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
        </Reveal>
      </div>
    </main>
  )
}

const formatClock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds))
  const m = Math.floor(s / 60)
  const rem = s % 60
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`
}

export function WatchPage({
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
}: {
  drama: Drama
  episode: Episode
  unlockedIds: string[]
  hasPass: boolean
  defaultQuality: VideoQuality
  autoPlayNext: boolean
  episodeProgressMap: Record<string, number>
  onSaveProgress: (dramaId: string, episodeId: string, percent: number, seconds: number) => void
  onRequestUnlock: (drama: Drama, ep: Episode) => void
  onSelectEpisode: (d: Drama, ep: Episode) => void
  go: (path: string) => void
}) {
  const isUnlocked = hasPass || episode.free || unlockedIds.includes(episode.id)
  const stageRef = useRef<HTMLDivElement>(null)

  const initialPct = episodeProgressMap[episode.id] ?? 45
  const [playing, setPlaying] = useState(isUnlocked)
  const [muted, setMuted] = useState(false)
  const [percent, setPercent] = useState(initialPct)
  const [quality, setQuality] = useState<VideoQuality>(defaultQuality)
  const [qualityMenuOpen, setQualityMenuOpen] = useState(false)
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
                <button className="btn btn-gold btn-shine" onClick={() => onRequestUnlock(drama, episode)}>
                  <Coins size={16} /> Débloquer ({episode.price} pièces)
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
                      className="btn btn-gold btn-shine btn-sm"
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

          <Reveal delay={0.2}>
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
          </Reveal>
        </div>

        <aside className="watch-sidebar">
          <Reveal delay={0.3}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong style={{ display: 'block', fontSize: 18 }}>Épisodes</strong>
              <small style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Saison 1 ({drama.episodes.length} épisodes)
              </small>
            </div>
            <ChevronDown size={16} style={{ color: 'var(--text-secondary)' }} />
          </div>

          <div className="player-sidebar-list">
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
          </div>

          {nextEp && (
            <div
              style={{
                marginTop: 18,
                paddingTop: 16,
                borderTop: '1px solid var(--border)',
              }}
            >
              <span className="eyebrow" style={{ fontSize: 9.5 }}>
                À SUIVRE
              </span>
              <p style={{ margin: '6px 0 12px', fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Ép. {nextEp.number} : {nextEp.title} ({nextEp.duration})
              </p>
              <button
                className="btn btn-gold btn-shine btn-sm"
                style={{ width: '100%' }}
                onClick={() => onSelectEpisode(drama, nextEp)}
              >
                Lancer l’épisode suivant <ArrowRight size={14} />
              </button>
            </div>
          )}
        </Reveal>
        </aside>
      </div>
    </main>
  )
}
