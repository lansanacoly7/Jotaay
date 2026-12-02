import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Clapperboard,
  Coins,
  Crown,
  LockKeyhole,
  SkipBack,
  SkipForward,
  Star,
  Type,
} from 'lucide-react'
import { stories, type Chapter, type Story } from '../data'
import type { ReadProgress, UserPreferences } from '../types'
import { StoryPosterCard } from '../components/Shared'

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
  const saved = savedStories.includes(story.id)
  const resumeCh =
    readProgress && readProgress.storyId === story.id
      ? story.chapters.find((c) => c.id === readProgress.chapterId)
      : undefined

  return (
    <main>
      {/* 8. Written Story Detail Page */}
      <section className="story-detail-hero" style={{ backgroundImage: `url("${story.banner}")` }}>
        <button className="back-btn" onClick={() => go('stories')}>
          <ArrowLeft size={15} /> Back to Stories
        </button>

        <div className="story-detail-grid">
          <div
            className="story-detail-cover"
            style={{
              backgroundImage: `linear-gradient(155deg, ${story.accent}bb, rgba(8,8,11,0.94)), url("${story.cover}")`,
            }}
          >
            <div className="story-poster-title">{story.title}</div>
            <div className="story-poster-author">{story.author}</div>
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <span className="eyebrow eyebrow-rule">
              {story.exclusive ? 'AUREA ORIGINAL FICTION' : 'SERIALIZED STORY'}
            </span>
            <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(34px, 4.4vw, 54px)', margin: '10px 0 8px' }}>
              {story.title}
            </h1>
            <p style={{ margin: '0 0 12px', fontSize: 14, color: 'var(--gold-bright)' }}>by {story.author}</p>

            <div className="hero-meta">
              <span style={{ color: 'var(--gold)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Star size={13} fill="currentColor" /> {story.rating}
              </span>
              <span className="dot">·</span>
              <span>{story.genre}</span>
              <span className="dot">·</span>
              <span>{story.reads} reads</span>
              <span className="dot">·</span>
              <span>{story.chapters.length} chapters</span>
            </div>

            <p className="hero-desc">{story.synopsis}</p>

            <div className="hero-actions">
              <button
                className="btn btn-gold"
                onClick={() => onSelectChapter(story, resumeCh || story.chapters[0])}
              >
                <BookOpen size={15} />
                {resumeCh ? `Continue Chapter ${resumeCh.number}` : 'Start Free Chapter 1'}
              </button>

              <button
                className="btn btn-ghost"
                style={saved ? { borderColor: 'var(--gold)', color: 'var(--gold)' } : undefined}
                onClick={() => onToggleSaveStory(story.id)}
              >
                <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
                {saved ? 'Saved' : 'Save Story'}
              </button>

              {story.dramaId && (
                <button className="btn btn-outline-gold" onClick={() => go(`drama/${story.dramaId}`)}>
                  <Clapperboard size={15} /> Watch Companion Drama
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="detail-body">
        <section>
          <div className="episode-selector-head">
            <div>
              <span className="eyebrow">TABLE OF CONTENTS</span>
              <h2>Chapters</h2>
            </div>
            <span className="pill-badge free">Free preview included on all locked chapters</span>
          </div>

          <div className="episode-list">
            {story.chapters.map((ch) => {
              const unlocked = hasPass || ch.free || unlockedIds.includes(ch.id)
              return (
                <button key={ch.id} className="episode-row" onClick={() => onSelectChapter(story, ch)}>
                  <span className="episode-row-num">{String(ch.number).padStart(2, '0')}</span>
                  <div className="episode-row-body">
                    <strong>{ch.title}</strong>
                    <p>{ch.previewLine}</p>
                  </div>
                  <div className="episode-row-meta">
                    <span className="episode-duration">{ch.minutes} min read</span>
                    {ch.free ? (
                      <span className="pill-badge free">FREE</span>
                    ) : unlocked ? (
                      <span className="pill-badge gold">
                        {hasPass ? <Crown size={11} /> : <Check size={11} />}
                        {hasPass ? 'PASS' : 'UNLOCKED'}
                      </span>
                    ) : (
                      <span className="pill-badge gold">
                        <LockKeyhole size={11} /> {ch.price} Coins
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
              <h2>More serialized stories</h2>
              <p className="section-sub">Curated literary fiction from West Africa</p>
            </div>
          </div>
          <div className="stories-catalog-grid">
            {stories
              .filter((s) => s.id !== story.id)
              .slice(0, 5)
              .map((s) => (
                <StoryPosterCard key={s.id} story={s} onOpen={() => onOpenStory(s)} />
              ))}
          </div>
        </section>
      </div>
    </main>
  )
}

export function ReaderPage({
  story,
  chapter,
  unlockedIds,
  hasPass,
  prefs,
  onUpdatePrefs,
  onSaveReadProgress,
  onRequestUnlock,
  onSelectChapter,
  go,
}: {
  story: Story
  chapter: Chapter
  unlockedIds: string[]
  hasPass: boolean
  prefs: UserPreferences
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void
  onSaveReadProgress: (storyId: string, chapterId: string, percent: number) => void
  onRequestUnlock: (story: Story, ch: Chapter) => void
  onSelectChapter: (s: Story, ch: Chapter) => void
  go: (path: string) => void
}) {
  const isUnlocked = hasPass || chapter.free || unlockedIds.includes(chapter.id)
  const [scrollPct, setScrollPct] = useState(8)
  const idx = story.chapters.findIndex((c) => c.id === chapter.id)
  const prev = story.chapters[idx - 1]
  const next = story.chapters[idx + 1]

  useEffect(() => {
    window.scrollTo({ top: 0 })
    setScrollPct(10)
    onSaveReadProgress(story.id, chapter.id, 10)
  }, [story.id, chapter.id])

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const pct = max > 0 ? Math.min(100, Math.max(10, Math.round((window.scrollY / max) * 100))) : 100
      setScrollPct(pct)
      onSaveReadProgress(story.id, chapter.id, pct)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [story.id, chapter.id, onSaveReadProgress])

  return (
    <main className={`reader-shell theme-${prefs.readerTheme}`}>
      {/* 9. Reading Interface */}
      <div className="reader-progress-bar">
        <i style={{ width: `${scrollPct}%` }} />
      </div>

      <div className="reader-topbar">
        <button className="back-btn" onClick={() => go(`story/${story.id}`)}>
          <ArrowLeft size={15} /> {story.title}
        </button>

        <div className="reader-controls">
          <button
            className="reader-ctrl-pill"
            onClick={() => onUpdatePrefs({ readerSize: Math.max(16, prefs.readerSize - 1) })}
            aria-label="Decrease text size"
          >
            A−
          </button>
          <button
            className="reader-ctrl-pill"
            onClick={() => onUpdatePrefs({ readerSize: Math.min(25, prefs.readerSize + 1) })}
            aria-label="Increase text size"
          >
            A+
          </button>
          <button
            className={`reader-ctrl-pill ${prefs.readerFont === 'serif' ? 'active' : ''}`}
            onClick={() =>
              onUpdatePrefs({ readerFont: prefs.readerFont === 'serif' ? 'sans' : 'serif' })
            }
          >
            <Type size={13} /> {prefs.readerFont === 'serif' ? 'Serif' : 'Sans'}
          </button>
          <button
            className="reader-ctrl-pill"
            onClick={() => {
              const order: UserPreferences['readerTheme'][] = ['obsidian', 'charcoal', 'sepia']
              const nextTheme = order[(order.indexOf(prefs.readerTheme) + 1) % order.length]
              onUpdatePrefs({ readerTheme: nextTheme })
            }}
          >
            {prefs.readerTheme === 'obsidian'
              ? 'Obsidian'
              : prefs.readerTheme === 'charcoal'
                ? 'Charcoal'
                : 'Sepia'}
          </button>
        </div>
      </div>

      <div className="reader-grid">
        <article className="reader-article">
          <header className="reader-article-head">
            <span className="eyebrow">
              {story.title} · CHAPTER {chapter.number}
            </span>
            <h1>{chapter.title}</h1>
            <small style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              by {story.author} · {chapter.minutes} min read · {scrollPct}% read
            </small>
          </header>

          {isUnlocked ? (
            <div
              className={`reader-prose font-${prefs.readerFont}`}
              style={{ fontSize: `${prefs.readerSize}px` }}
            >
              {chapter.content.map((paragraph, index) => (
                <p key={index} className={index === 0 ? 'lead' : ''}>
                  {paragraph}
                </p>
              ))}
              <div style={{ textAlign: 'center', color: 'var(--gold)', margin: '28px 0 12px', letterSpacing: '0.4em' }}>
                ✦ ✦ ✦
              </div>
            </div>
          ) : (
            <>
              <div
                className={`reader-prose font-${prefs.readerFont} preview-fade`}
                style={{ fontSize: `${prefs.readerSize}px` }}
              >
                <p className="lead">{chapter.previewLine}</p>
                <p>{chapter.content[0]}</p>
              </div>

              <div className="chapter-paywall-card">
                <span className="eyebrow">
                  <LockKeyhole size={12} /> FREE PREVIEW ENDED
                </span>
                <h2>Unlock Chapter {chapter.number}</h2>
                <p>
                  Continue reading <em>{story.title}</em> instantly with {chapter.price} Coins or unlock the entire
                  library with AUREA Pass.
                </p>
                <button className="btn btn-gold" onClick={() => onRequestUnlock(story, chapter)}>
                  <Coins size={16} /> Unlock Chapter · {chapter.price} Coins
                </button>
              </div>
            </>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 12,
              marginTop: 42,
              paddingTop: 22,
              borderTop: '1px solid var(--border)',
            }}
          >
            <button
              className="btn btn-ghost btn-sm"
              disabled={!prev}
              onClick={() => prev && onSelectChapter(story, prev)}
            >
              <SkipBack size={14} /> Previous Chapter
            </button>
            <button
              className="btn btn-outline-gold btn-sm"
              disabled={!next}
              onClick={() => next && onSelectChapter(story, next)}
            >
              Next Chapter <SkipForward size={14} />
            </button>
          </div>
        </article>

        <aside className="watch-sidebar">
          <span className="eyebrow">CHAPTERS</span>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 20, margin: '4px 0 0' }}>{story.title}</h2>
          <div className="watch-sidebar-list">
            {story.chapters.map((ch) => {
              const chUnlocked = hasPass || ch.free || unlockedIds.includes(ch.id)
              return (
                <button
                  key={ch.id}
                  className={`watch-ep-item ${ch.id === chapter.id ? 'active' : ''}`}
                  onClick={() => onSelectChapter(story, ch)}
                >
                  <div className="watch-ep-copy">
                    <b>
                      {String(ch.number).padStart(2, '0')} · {ch.title}
                    </b>
                    <small>
                      {ch.minutes} min · {ch.free ? 'Free' : chUnlocked ? 'Unlocked' : `${ch.price} Coins`}
                    </small>
                  </div>
                  {!chUnlocked && <LockKeyhole size={14} style={{ color: 'var(--gold)', flexShrink: 0 }} />}
                </button>
              )
            })}
          </div>
        </aside>
      </div>
    </main>
  )
}
