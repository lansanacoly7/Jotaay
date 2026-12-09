import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  LockKeyhole,
  Moon,
  SlidersHorizontal,
} from 'lucide-react'
import { stories, type Chapter, type Story } from '../data'
import type { ReadProgress, UserPreferences } from '../types'
import { ErrorPanel, SkeletonBlock } from '../components/States'

export function StoryDetailPage({
  story,
  savedStories,
  unlockedIds,
  hasPass,
  readProgress,
  onToggleSaveStory,
  onSelectChapter,
  onOpenStory,
  go,
}: {
  story: Story
  savedStories: string[]
  unlockedIds: string[]
  hasPass: boolean
  readProgress: ReadProgress | null
  onToggleSaveStory: (id: string) => void
  onSelectChapter: (s: Story, ch: Chapter) => void
  onOpenStory: (s: Story) => void
  go: (path: string) => void
}) {
  const [tab, setTab] = useState<'chapters' | 'about'>('chapters')
  const saved = savedStories.includes(story.id)
  const resumeCh =
    readProgress && readProgress.storyId === story.id
      ? story.chapters.find((c) => c.id === readProgress.chapterId)
      : undefined
  const activeChapterNum = resumeCh?.number ?? 3
  const overallPct = readProgress && readProgress.storyId === story.id ? readProgress.percent : 35
  const recommendations = stories.filter((s) => s.id !== story.id).slice(0, 2)

  return (
    <main className="story-detail-layout">
      {/* Screen 7 Left Cover + Recommendations */}
      <aside>
        <div
          className="story-cover-large"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(12,12,15,0.38) 0%, rgba(12,12,15,0.06) 38%, rgba(12,12,15,0.22) 68%, rgba(12,12,15,0.86) 100%), url("${story.cover}")`,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 600, color: '#f5efe4', textAlign: 'center', textShadow: '0 1px 6px rgba(0,0,0,0.75)' }}>
            {story.author}
          </span>
          <div
            style={{
              fontFamily: 'var(--serif)',
              fontStyle: 'italic',
              fontSize: 30,
              lineHeight: 1.05,
              textAlign: 'center',
              color: '#f5efe4',
              textShadow: '0 2px 12px rgba(0,0,0,0.85)',
              marginTop: 8,
            }}
          >
            {story.title}
          </div>
          <div
            style={{
              width: 84,
              height: 2,
              background: '#d4af37',
              margin: '10px auto 0',
            }}
          />
        </div>

        <h3 style={{ fontFamily: 'var(--serif)', fontSize: 19, margin: '26px 0 12px', color: 'var(--ivory)' }}>
          Vous aimerez aussi
        </h3>

        <div className="story-reco-grid">
          {recommendations.map((rec) => (
            <button
              key={rec.id}
              className="story-mini-book"
              style={{ backgroundImage: `url("${rec.cover}")` }}
              onClick={() => onOpenStory(rec)}
            >
              <small style={{ fontSize: 10, color: 'var(--ivory-2)' }}>{rec.author}</small>
              <strong style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 16, lineHeight: 1.1, color: 'var(--ivory)', marginTop: 4 }}>
                {rec.title}
              </strong>
            </button>
          ))}
        </div>
      </aside>

      {/* Screen 7 Right Details & Chapters (Ivory Free Rows + Dark Locked Rows) */}
      <section style={{ minWidth: 0 }}>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(34px, 4vw, 48px)', lineHeight: 1.08, margin: '0 0 6px', color: 'var(--ivory)' }}>
          {story.title}
        </h1>
        <p style={{ margin: '0 0 16px', fontSize: 16, color: 'var(--text-secondary)' }}>{story.author}</p>

        <p style={{ margin: '0 0 18px', fontSize: 14.5, lineHeight: 1.65, color: '#ddd6cf', maxWidth: 680 }}>
          {story.synopsis}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 20 }}>
          <span className="badge-pill burgundy">{story.genre}</span>
          <span style={{ color: 'var(--border-strong)' }}>|</span>
          <span style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>{story.totalChaptersLabel} chapitres</span>
        </div>

        <div style={{ marginBottom: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 8 }}>
            <strong style={{ color: 'var(--ivory)' }}>Ma lecture</strong>
            <span style={{ color: 'var(--text-secondary)' }}>
              Chapitre {activeChapterNum} sur {story.totalChaptersLabel} · {overallPct} %
            </span>
          </div>
          <div className="progress-track">
            <i style={{ width: `${overallPct}%` }} />
          </div>
        </div>

        <div className="home-hero-actions">
          <button
            className="btn btn-coral"
            onClick={() => onSelectChapter(story, resumeCh || story.chapters[0])}
          >
            <BookOpen size={15} /> Continuer la lecture
          </button>

          <button
            className="btn btn-ghost"
            style={saved ? { borderColor: 'var(--coral)', color: 'var(--coral)' } : undefined}
            onClick={() => onToggleSaveStory(story.id)}
          >
            <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} />
            {saved ? 'Enregistrée' : 'Enregistrer'}
          </button>

          {story.dramaId && (
            <button className="btn btn-outline-accent" onClick={() => go(`drama/${story.dramaId}`)}>
              Voir la série liée <ArrowRight size={14} />
            </button>
          )}
        </div>

        <div className="story-tabs">
          <button className={tab === 'chapters' ? 'active' : ''} onClick={() => setTab('chapters')}>
            Chapitres
          </button>
          <button className={tab === 'about' ? 'active' : ''} onClick={() => setTab('about')}>
            À propos
          </button>
        </div>

        {tab === 'chapters' ? (
          <div className="chapter-list-ref">
            {story.chapters.map((ch) => {
              const unlocked = hasPass || ch.free || unlockedIds.includes(ch.id)
              const isIvoryRow = ch.free
              const isCurrentProgress = ch.number === 3 && !readProgress?.chapterId
              const isRead = ch.number < activeChapterNum

              return (
                <button
                  key={ch.id}
                  className={isIvoryRow ? 'chapter-row-free' : 'chapter-row-locked'}
                  onClick={() => onSelectChapter(story, ch)}
                >
                  <span style={{ fontWeight: 600, fontSize: 13.5, opacity: 0.72 }}>
                    {String(ch.number).padStart(2, '0')}
                  </span>

                  <div style={{ minWidth: 0 }}>
                    <strong style={{ display: 'block', fontSize: 15 }}>{ch.title}</strong>
                  </div>

                  <div className="ch-min-col" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                    <span style={{ fontSize: 12.5, opacity: 0.75 }}>{ch.minutes} min de lecture</span>

                    {isIvoryRow && (
                      isRead ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '3px 10px',
                            borderRadius: 999,
                            background: 'rgba(212, 175, 55, 0.16)',
                            color: '#7a590f',
                            fontSize: 11.5,
                            fontWeight: 700,
                          }}
                        >
                          <Check size={11} /> Lu
                        </span>
                      ) : isCurrentProgress || (readProgress?.chapterId === ch.id) ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: 110 }}>
                          <span className="progress-track" style={{ background: 'rgba(27,20,20,0.14)' }}>
                            <i style={{ width: `${readProgress?.chapterId === ch.id ? readProgress.percent : 70}%` }} />
                          </span>
                          <span style={{ fontSize: 11.5, fontWeight: 600 }}>
                            {readProgress?.chapterId === ch.id ? readProgress.percent : 70} %
                          </span>
                        </div>
                      ) : null
                    )}
                  </div>

                  <div style={{ justifySelf: 'end' }}>
                    {isIvoryRow ? (
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '5px 11px',
                          borderRadius: 5,
                          border: '1px solid rgba(27, 20, 20, 0.25)',
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        Aperçu gratuit
                      </span>
                    ) : unlocked ? (
                      <span className="badge-pill coral">{hasPass ? 'Pass' : 'Débloqué'}</span>
                    ) : (
                      <span className="badge-pill burgundy">
                        <LockKeyhole size={11} /> Premium
                      </span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="settings-card" style={{ marginTop: 18 }}>
            <span className="kicker">NOTE ÉDITORIALE</span>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: 'var(--text-secondary)' }}>
              Écrit par <strong>{story.author}</strong>, ce récit explore les mémoires familiales et les destins croisés
              d’Afrique de l’Ouest. Les trois premiers chapitres sont accessibles librement en aperçu gratuit.
            </p>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Note des lecteurs : {story.rating} · {story.reads} lectures enregistrées
            </div>
          </div>
        )}
      </section>
    </main>
  )
}

type ReaderPageProps = {
  story?: Story | null
  chapter?: Chapter | null
  unlockedIds: string[]
  hasPass: boolean
  prefs: UserPreferences
  readProgress: ReadProgress | null
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void
  onSaveReadProgress: (storyId: string, chapterId: string, percent: number) => void
  onRequestUnlock: (story: Story, ch: Chapter) => void
  onSelectChapter: (s: Story, ch: Chapter) => void
  go: (path: string) => void
}

export function ReaderPage(props: ReaderPageProps) {
  const [status, setStatus] = useState<'loading' | 'ready'>('loading')
  const [reloadKey, setReloadKey] = useState(0)
  const story = props.story
  const chapter = props.chapter
  const hasContent = Boolean(story && chapter)

  useEffect(() => {
    if (!hasContent) return
    setStatus('loading')
    const timer = window.setTimeout(() => setStatus('ready'), 280)
    return () => window.clearTimeout(timer)
  }, [hasContent, story?.id, chapter?.id, reloadKey])

  if (!story || !chapter) {
    return (
      <main className="media-state-shell">
        <ErrorPanel
          title="Chapitre introuvable"
          message="Ce chapitre n’existe pas ou a été retiré de la bibliothèque. Vérifiez le lien ou revenez à la liste des histoires."
          onRetry={() => window.location.reload()}
          extra={
            <button className="btn btn-ghost btn-sm" onClick={() => props.go('stories')}>
              <ChevronLeft size={14} /> Retour au catalogue
            </button>
          }
        />
      </main>
    )
  }

  if (status === 'loading') {
    return (
      <main className="media-state-shell" role="status" aria-live="polite">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <SkeletonBlock width={112} height={16} />
          <div style={{ display: 'flex', gap: 10 }}>
            <SkeletonBlock width={54} height={26} radius={999} />
            <SkeletonBlock width={110} height={26} radius={999} />
            <SkeletonBlock width={132} height={26} radius={999} />
          </div>
        </div>
        <div className="reader-skeleton-paper">
          <SkeletonBlock width="48%" height={28} />
          <SkeletonBlock width="100%" height={2} radius={0} />
          {[96, 100, 92, 100, 88, 64].map((width, index) => (
            <SkeletonBlock key={index} width={`${width}%`} height={13} />
          ))}
          <SkeletonBlock width="40%" height={13} style={{ marginTop: 10 }} />
        </div>
        <span className="sr-only">Chargement du chapitre…</span>
      </main>
    )
  }

  return <ReaderPageContent {...props} story={story} chapter={chapter} />
}

function ReaderPageContent({
  story,
  chapter,
  unlockedIds,
  hasPass,
  prefs,
  readProgress,
  onUpdatePrefs,
  onSaveReadProgress,
  onRequestUnlock,
  onSelectChapter,
  go,
}: ReaderPageProps & { story: Story; chapter: Chapter }) {
  const isUnlocked = hasPass || chapter.free || unlockedIds.includes(chapter.id)
  const [scrollPct, setScrollPct] = useState(0)
  const [bookmarked, setBookmarked] = useState(false)
  const readProgressRef = useRef(readProgress)
  readProgressRef.current = readProgress
  const restoredKeyRef = useRef('')
  const idx = story.chapters.findIndex((c) => c.id === chapter.id)
  const prev = story.chapters[idx - 1]
  const next = story.chapters[idx + 1]

  // Restore the last reading position (percent) once per chapter, then let scrolling take over.
  useEffect(() => {
    const key = `${story.id}:${chapter.id}`
    if (restoredKeyRef.current === key) return
    restoredKeyRef.current = key
    const stored = readProgressRef.current
    const pct =
      stored && stored.storyId === story.id && stored.chapterId === chapter.id
        ? Math.max(0, Math.min(100, stored.percent))
        : 0
    setScrollPct(pct)
    const timer = window.setTimeout(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      window.scrollTo({ top: max > 40 && pct > 0 ? (pct / 100) * max : 0 })
    }, 80)
    if (pct > 0) onSaveReadProgress(story.id, chapter.id, pct)
    return () => window.clearTimeout(timer)
  }, [story.id, chapter.id, onSaveReadProgress])

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (max > 40) {
        const pct = Math.min(100, Math.max(10, Math.round((window.scrollY / max) * 100)))
        setScrollPct(pct)
        onSaveReadProgress(story.id, chapter.id, pct)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [story.id, chapter.id, onSaveReadProgress])

  const cycleSpacing = () => {
    const order: UserPreferences['readerSpacing'][] = ['compact', 'normal', 'airy']
    const nextIdx = (order.indexOf(prefs.readerSpacing) + 1) % order.length
    onUpdatePrefs({ readerSpacing: order[nextIdx] })
  }

  const cycleTheme = () => {
    const order: UserPreferences['readerTheme'][] = ['ivory', 'sepia', 'dark']
    const nextIdx = (order.indexOf(prefs.readerTheme) + 1) % order.length
    onUpdatePrefs({ readerTheme: order[nextIdx] })
  }

  const lineHeight = prefs.readerSpacing === 'compact' ? 1.55 : prefs.readerSpacing === 'airy' ? 2.05 : 1.78
  const spacingLabel =
    prefs.readerSpacing === 'compact' ? 'Compact' : prefs.readerSpacing === 'airy' ? 'Aéré' : 'Interlignage'
  const themeLabel =
    prefs.readerTheme === 'ivory' ? 'Papier' : prefs.readerTheme === 'sepia' ? 'Sépia' : 'Nuit'

  return (
    <main className="reader-shell">
      {/* Screen 8 Top Reading Toolbar */}
      <div className="reader-topbar">
        <button className="checkout-back-btn" onClick={() => go(`story/${story.id}`)}>
          <ChevronLeft size={16} /> Sommaire
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              className="player-icon-btn"
              onClick={() => onUpdatePrefs({ readerSize: Math.max(16, prefs.readerSize - 1) })}
              aria-label="Réduire le texte"
            >
              A−
            </button>
            <button
              className="player-icon-btn"
              onClick={() => onUpdatePrefs({ readerSize: Math.min(25, prefs.readerSize + 1) })}
              aria-label="Agrandir le texte"
            >
              A+
            </button>
          </div>

          <span style={{ color: 'var(--border-strong)' }}>|</span>

          <button className="player-icon-btn" style={{ fontSize: 13 }} onClick={cycleSpacing}>
            <SlidersHorizontal size={14} /> {spacingLabel}
          </button>

          <span style={{ color: 'var(--border-strong)' }}>|</span>

          <button className="player-icon-btn" style={{ fontSize: 13 }} onClick={cycleTheme}>
            <Moon size={14} /> Thème : {themeLabel}
          </button>

          <span style={{ color: 'var(--border-strong)' }}>|</span>

          <button
            className="player-icon-btn"
            style={{ fontSize: 13, color: bookmarked ? 'var(--coral)' : undefined }}
            onClick={() => setBookmarked((b) => !b)}
          >
            <Bookmark size={14} fill={bookmarked ? 'currentColor' : 'none'} /> Marque-page
          </button>
        </div>
      </div>

      {/* Screen 8 Ivory Paper Reading Canvas */}
      <div className={`reader-paper theme-${prefs.readerTheme}`}>
        <article className="reader-article">
          <h1>
            Chapitre {chapter.number} — {chapter.title}
          </h1>
          <div className="reader-rule" />

          {isUnlocked ? (
            <div
              className="reader-prose"
              style={{ fontSize: `${prefs.readerSize}px`, lineHeight }}
            >
              {chapter.content.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          ) : (
            <div>
              <div
                className="reader-prose"
                style={{ fontSize: `${prefs.readerSize}px`, lineHeight, opacity: 0.85 }}
              >
                <p>{chapter.previewLine}</p>
                <p>{chapter.content[0]}</p>
              </div>

              <div
                style={{
                  marginTop: 28,
                  padding: 26,
                  borderRadius: 'var(--radius)',
                  background: prefs.readerTheme === 'dark' ? '#1c1515' : '#ebe0d2',
                  color: prefs.readerTheme === 'dark' ? 'var(--ivory)' : 'var(--ivory-ink)',
                  textAlign: 'center',
                }}
              >
                <span className="kicker" style={{ color: '#8d6815' }}>
                  <LockKeyhole size={12} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  CHAPITRE PREMIUM
                </span>
                <h2 style={{ fontFamily: 'var(--serif)', fontSize: 24, margin: '8px 0 8px' }}>
                  Débloquer le chapitre {chapter.number}
                </h2>
                <p style={{ margin: '0 0 18px', fontSize: 14, opacity: 0.82 }}>
                  Poursuivez la lecture de <em>{story.title}</em> immédiatement pour {chapter.price} crédits ou avec
                  l’accès mensuel.
                </p>
                <button className="btn btn-burgundy" onClick={() => onRequestUnlock(story, chapter)}>
                  Débloquer · {chapter.price} crédits
                </button>
              </div>
            </div>
          )}
        </article>
      </div>

      {/* Screen 8 Bottom Navigation Bar */}
      <div className="reader-bottom-bar">
        <button
          className="checkout-back-btn"
          disabled={!prev}
          style={{ opacity: prev ? 1 : 0.35 }}
          onClick={() => prev && onSelectChapter(story, prev)}
        >
          <ChevronLeft size={16} /> Chapitre précédent
        </button>

        <div className="progress-line-row" style={{ flex: 1, maxWidth: 460 }}>
          <span className="progress-track">
            <i style={{ width: `${scrollPct}%` }} />
          </span>
          <span style={{ fontSize: 12.5, whiteSpace: 'nowrap' }}>{scrollPct} %</span>
        </div>

        <button
          className="checkout-back-btn"
          disabled={!next}
          style={{ opacity: next ? 1 : 0.35 }}
          onClick={() => next && onSelectChapter(story, next)}
        >
          Chapitre suivant <ChevronRight size={16} />
        </button>
      </div>
    </main>
  )
}
