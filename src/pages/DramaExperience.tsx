import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Coins,
  Crown,
  LockKeyhole,
  Maximize,
  Minimize,
  Pause,
  Play,
  PlayCircle,
  RotateCcw,
  RotateCw,
  Settings2,
  SkipBack,
  SkipForward,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { dramas, stories, videoQualities, type Drama, type Episode, type VideoQuality } from '../data'
import type { WatchProgress } from '../types'
import { DramaCard, DramaTitle } from '../components/Shared'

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
  const [filterMode, setFilterMode] = useState<'all' | 'free' | 'premium'>('all')
  const saved = savedDramas.includes(drama.id)
  const resumeEp =
    watchProgress && watchProgress.dramaId === drama.id
      ? drama.episodes.find((e) => e.id === watchProgress.episodeId)
      : undefined
  const companionStory = drama.companionStoryId
    ? stories.find((s) => s.id === drama.companionStoryId)
    : undefined

  const filteredEpisodes = drama.episodes.filter((ep) => {
    const isUnlocked = hasPass || ep.free || unlockedIds.includes(ep.id)
    if (filterMode === 'free') return ep.free
    if (filterMode === 'premium') return !ep.free && !isUnlocked
    return true
  })

  return (
    <main>
      {/* 3. Drama Detail Hero */}
      <section className="detail-hero" style={{ backgroundImage: `url("${drama.banner}")` }}>
        <button className="back-btn" onClick={() => go('dramas')}>
          <ArrowLeft size={15} /> Back to Dramas
        </button>

        <div className="detail-hero-copy">
          <span className="eyebrow eyebrow-rule">{drama.subtitle}</span>
          <h1>
            <DramaTitle drama={drama} />
          </h1>

          <div className="hero-meta">
            <span style={{ color: 'var(--gold)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Star size={13} fill="currentColor" /> {drama.rating}
            </span>
            <span className="dot">·</span>
            <span>{drama.year}</span>
            <span className="dot">·</span>
            <span>{drama.genre}</span>
            <span className="dot">·</span>
            <span>{drama.episodes.length} episodes</span>
            <span className="quality-tag">{drama.qualityBadge}</span>
          </div>

          <p className="hero-desc">{drama.synopsis}</p>

          <div className="detail-credits">
            <span>
              Director: <b>{drama.director}</b>
            </span>
            <span>
              Starring: <b>{drama.cast.join(', ')}</b>
            </span>
          </div>

          <div className="hero-actions">
            <button className="btn btn-gold" onClick={() => onSelectEpisode(drama, resumeEp || drama.episodes[0])}>
              <Play size={15} fill="currentColor" />
              {resumeEp ? `Resume Episode ${resumeEp.number}` : 'Watch Episode 1'}
            </button>

            <button className="btn btn-ghost" onClick={() => onOpenTrailer(drama)}>
              <PlayCircle size={16} /> Watch Trailer ({drama.trailerDuration})
            </button>

            <button
              className="btn btn-ghost"
              style={saved ? { borderColor: 'var(--gold)', color: 'var(--gold)' } : undefined}
              onClick={() => onToggleSaveDrama(drama.id)}
            >
              <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
              {saved ? 'In My Library' : 'Save'}
            </button>

            {companionStory && (
              <button className="btn btn-outline-gold" onClick={() => go(`story/${companionStory.id}`)}>
                <BookOpen size={15} /> Companion Story
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="detail-body">
        {/* 5. Episode Selection Interface */}
        <section>
          <div className="episode-selector-head">
            <div>
              <span className="eyebrow">SEASON 1 · {drama.episodes.length} EPISODES</span>
              <h2>Select an episode</h2>
            </div>

            <div className="chip-group">
              {(['all', 'free', 'premium'] as const).map((tab) => (
                <button
                  key={tab}
                  className={`chip-btn ${filterMode === tab ? 'active' : ''}`}
                  onClick={() => setFilterMode(tab)}
                >
                  {tab === 'all' ? 'All Episodes' : tab === 'free' ? 'Free Episodes' : 'Premium Locked'}
                </button>
              ))}
            </div>
          </div>

          <div className="episode-list">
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
                      <span className="pill-badge free">FREE</span>
                    ) : isUnlocked ? (
                      <span className="pill-badge gold">
                        {hasPass ? <Crown size={11} /> : <Check size={11} />}
                        {hasPass ? 'PASS' : 'UNLOCKED'}
                      </span>
                    ) : (
                      <span className="pill-badge gold">
                        <LockKeyhole size={11} /> {ep.price} Coins
                      </span>
                    )}
                    <ArrowRight size={15} style={{ color: 'var(--text-muted)' }} />
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        <section>
          <div className="section-head">
            <div>
              <h2>More dramas you may love</h2>
              <p className="section-sub">Handpicked from the AUREA catalog</p>
            </div>
          </div>
          <div className="drama-grid-4">
            {dramas
              .filter((d) => d.id !== drama.id)
              .slice(0, 4)
              .map((d) => (
                <DramaCard
                  key={d.id}
                  drama={d}
                  saved={savedDramas.includes(d.id)}
                  onToggleSave={() => onToggleSaveDrama(d.id)}
                  onOpen={() => onOpenDrama(d)}
                />
              ))}
          </div>
        </section>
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

  const initialPct = episodeProgressMap[episode.id] ?? 12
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
    const startPct = episodeProgressMap[episode.id] ?? 0
    setPercent(startPct)
    setPlaying(isUnlocked)
    setQualityMenuOpen(false)
  }, [drama.id, episode.id, isUnlocked])

  // Automatic playback progress saving while watching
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

  return (
    <main className="watch-shell">
      <div className="watch-topbar">
        <button className="back-btn" onClick={() => go(`drama/${drama.id}`)}>
          <ArrowLeft size={15} /> <DramaTitle drama={drama} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="pill-badge gold">Progress auto-saved</span>
          <span className="quality-tag">{quality}</span>
        </div>
      </div>

      <div className="watch-layout">
        <div>
          {/* 4. Cinematic Video Player */}
          <div className="player-stage" ref={stageRef}>
            <div
              className={`player-visual ${playing && isUnlocked ? 'is-playing' : ''} ${!isUnlocked ? 'is-locked' : ''}`}
              style={{ backgroundImage: `url("${episode.image}")` }}
            />
            <div className="player-vignette" />

            <div className="player-hud-top">
              <span className="pill-badge">
                EP {episode.number} · {episode.title}
              </span>
              {isUnlocked && (
                <button
                  className="pill-badge"
                  style={{ cursor: 'pointer' }}
                  onClick={() => setCaptionsOn((v) => !v)}
                >
                  CC {captionsOn ? 'ON' : 'OFF'}
                </button>
              )}
            </div>

            {!isUnlocked ? (
              <div className="player-lock-gate">
                <span
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    background: 'var(--gold-tint)',
                    border: '1px solid var(--gold-border)',
                    display: 'grid',
                    placeItems: 'center',
                    color: 'var(--gold-bright)',
                  }}
                >
                  <LockKeyhole size={22} />
                </span>
                <h2>
                  Episode {episode.number}: {episode.title}
                </h2>
                <p>
                  This premium episode is {episode.price} Coins—or stream every AUREA series unlimited with AUREA Pass.
                </p>
                <button className="btn btn-gold" onClick={() => onRequestUnlock(drama, episode)}>
                  <Coins size={16} /> Unlock Episode ({episode.price} Coins)
                </button>
              </div>
            ) : (
              <>
                <button
                  className="player-center-btn"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Pause episode' : 'Play episode'}
                >
                  {playing ? (
                    <Pause size={26} fill="currentColor" />
                  ) : (
                    <Play size={26} fill="currentColor" style={{ marginLeft: 3 }} />
                  )}
                </button>

                {captionsOn && <div className="player-cue-caption">{episode.previewCue}</div>}

                {showUpNext && (
                  <div className="up-next-overlay">
                    <span className="eyebrow">NEXT EPISODE RECOMMENDATION</span>
                    <strong>
                      Ep {nextEp.number} · {nextEp.title}
                    </strong>
                    <small>
                      {nextEp.free || hasPass || unlockedIds.includes(nextEp.id)
                        ? autoPlayNext
                          ? 'Ready to stream immediately'
                          : 'Up next in queue'
                        : `Premium · ${nextEp.price} Coins`}
                    </small>
                    <button
                      className="btn btn-gold btn-sm"
                      style={{ width: '100%' }}
                      onClick={() => onSelectEpisode(drama, nextEp)}
                    >
                      <SkipForward size={14} /> Watch Episode {nextEp.number}
                    </button>
                  </div>
                )}

                <div className="player-controls">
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

                  <div className="player-controls-row">
                    <div className="player-ctrl-group">
                      <button
                        className="player-icon-btn"
                        onClick={() => setPlaying((p) => !p)}
                        aria-label={playing ? 'Pause' : 'Play'}
                      >
                        {playing ? <Pause size={16} /> : <Play size={16} />}
                      </button>
                      <button className="player-icon-btn" onClick={() => jumpSeconds(-15)} aria-label="Rewind 15s">
                        <RotateCcw size={15} />
                      </button>
                      <button className="player-icon-btn" onClick={() => jumpSeconds(15)} aria-label="Forward 15s">
                        <RotateCw size={15} />
                      </button>
                      <button className="player-icon-btn" onClick={() => setMuted((m) => !m)} aria-label="Toggle mute">
                        {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                      </button>
                      <span className="player-time">
                        {formatClock(currentSeconds)} / {episode.duration}
                      </span>
                    </div>

                    <div className="player-ctrl-group">
                      <div className="quality-picker">
                        <button
                          className="quality-trigger"
                          onClick={() => setQualityMenuOpen((o) => !o)}
                          aria-label="Video quality"
                        >
                          <Settings2 size={13} style={{ color: 'var(--gold)' }} />
                          {quality}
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
                                {quality === q && <Check size={13} />}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <button className="player-icon-btn" onClick={toggleFullscreen} aria-label="Fullscreen">
                        {isFullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 20,
              padding: '20px 2px',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <span className="eyebrow">
                <DramaTitle drama={drama} /> · EPISODE {episode.number}
              </span>
              <h1 style={{ fontFamily: 'var(--serif)', fontSize: 26, margin: '6px 0' }}>{episode.title}</h1>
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
                <SkipBack size={14} /> Previous
              </button>
              <button
                className="btn btn-outline-gold btn-sm"
                disabled={!nextEp}
                onClick={() => nextEp && onSelectEpisode(drama, nextEp)}
              >
                Next Episode <SkipForward size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* 5. In-Player Episode Selection Panel */}
        <aside className="watch-sidebar">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span className="eyebrow">EPISODES</span>
              <h2 style={{ fontFamily: 'var(--serif)', fontSize: 21, margin: '4px 0 0' }}>Season 1</h2>
            </div>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {episode.number} / {drama.episodes.length}
            </span>
          </div>

          <div className="watch-sidebar-list">
            {drama.episodes.map((ep) => {
              const epUnlocked = hasPass || ep.free || unlockedIds.includes(ep.id)
              const current = ep.id === episode.id
              return (
                <button
                  key={ep.id}
                  className={`watch-ep-item ${current ? 'active' : ''}`}
                  onClick={() => onSelectEpisode(drama, ep)}
                >
                  <div className="watch-ep-thumb">
                    <img src={ep.image} alt={ep.title} />
                  </div>
                  <div className="watch-ep-copy">
                    <b>
                      {String(ep.number).padStart(2, '0')} · {ep.title}
                    </b>
                    <small>
                      {ep.duration} · {ep.free ? 'Free' : epUnlocked ? 'Unlocked' : `${ep.price} Coins`}
                    </small>
                  </div>
                  {!epUnlocked && <LockKeyhole size={14} style={{ color: 'var(--gold)', flexShrink: 0 }} />}
                </button>
              )
            })}
          </div>

          {nextEp && (
            <div
              style={{
                marginTop: 16,
                paddingTop: 14,
                borderTop: '1px solid var(--border)',
              }}
            >
              <span className="eyebrow" style={{ fontSize: 9.5 }}>
                UP NEXT
              </span>
              <p style={{ margin: '6px 0 10px', fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Ep {nextEp.number}: {nextEp.title} ({nextEp.duration})
              </p>
              <button
                className="btn btn-gold btn-sm"
                style={{ width: '100%' }}
                onClick={() => onSelectEpisode(drama, nextEp)}
              >
                Play Next Episode <ArrowRight size={14} />
              </button>
            </div>
          )}
        </aside>
      </div>
    </main>
  )
}
