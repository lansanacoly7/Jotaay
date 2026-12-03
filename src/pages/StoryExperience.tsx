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
import { StoryPosterCard, Reveal } from '../components/Shared'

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
      <Reveal delay={0.05}>
      <section className="story-detail-hero" style={{ backgroundImage: `url("${story.banner}")` }}>
        <button className="back-btn" onClick={() => go('stories')}>
          <ArrowLeft size={15} /> Histoires
        </button>

        <div className="story-detail-grid">
          <div
            className="story-detail-cover"
            style={{
              backgroundImage: `linear-gradient(155deg, ${story.accent}66, rgba(6,6,8,0.94)), url("${story.cover}")`,
            }}
          >
            <span className="story-cover-frame" aria-hidden="true" />
            <div className="story-poster-title">{story.title}</div>
            <div className="story-poster-author">{story.author}</div>
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <span className="eyebrow eyebrow-rule">
              {story.exclusive ? 'CRÉATION LITTÉRAIRE AUREA' : 'FEUILLETON'}
            </span>
            <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(36px, 4.4vw, 56px)', margin: '12px 0 8px' }}>
              {story.title}
            </h1>
            <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--gold-bright)' }}>par {story.author}</p>

            <div className="hero-meta">
              <span style={{ color: 'var(--gold)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Star size={13} fill="currentColor" /> {story.rating}
              </span>
              <span className="dot">·</span>
              <span>{story.genre}</span>
              <span className="dot">·</span>
              <span>{story.reads} lectures</span>
              <span className="dot">·</span>
              <span>{story.chapters.length} chapitres</span>
            </div>

            <p className="hero-desc">{story.synopsis}</p>

            <div className="hero-actions">
              <button
                className="btn btn-gold btn-shine"
                onClick={() => onSelectChapter(story, resumeCh || story.chapters[0])}
              >
                <BookOpen size={15} />
                {resumeCh ? `Reprendre au chapitre ${resumeCh.number}` : 'Lire le chapitre 1 (gratuit)'}
              </button>

              <button
                className="btn btn-ghost"
                style={saved ? { borderColor: 'var(--gold)', color: 'var(--gold)' } : undefined}
                onClick={() => onToggleSaveStory(story.id)}
              >
                <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
                {saved ? 'Enregistrée' : 'Ma liste'}
              </button>

              {story.dramaId && (
                <button className="btn btn-outline-gold" onClick={() => go(`drama/${story.dramaId}`)}>
                  <Clapperboard size={15} /> Voir la série liée
                </button>
              )}
            </div>
          </div>
          </div>
        </section>
      </Reveal>

      <div className="detail-body">
        <Reveal delay={0.16}>
        <section>
          <div className="episode-selector-head">
            <div>
              <span className="eyebrow">SOMMAIRE</span>
              <h2>Chapitres</h2>
            </div>
            <span className="pill-badge free">Extrait gratuit sur tous les chapitres premium</span>
          </div>

          <div className="episode-list reveal-stagger">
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
                    <span className="episode-duration">{ch.minutes} min</span>
                    {ch.free ? (
                      <span className="pill-badge free">GRATUIT</span>
                    ) : unlocked ? (
                      <span className="pill-badge gold">
                        {hasPass ? <Crown size={11} /> : <Check size={11} />}
                        {hasPass ? 'PASS' : 'DÉBLOQUÉ'}
                      </span>
                    ) : (
                      <span className="pill-badge gold">
                        <LockKeyhole size={11} /> {ch.price} pièces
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
            <h2>Autres histoires à lire</h2>
          </div>
          <div className="stories-catalog-grid reveal-stagger">
            {stories
              .filter((s) => s.id !== story.id)
              .slice(0, 5)
              .map((s) => (
                <StoryPosterCard key={s.id} story={s} onOpen={() => onOpenStory(s)} />
              ))}
          </div>
        </section>
        </Reveal>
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
            aria-label="Réduire la taille du texte"
          >
            A−
          </button>
          <button
            className="reader-ctrl-pill"
            onClick={() => onUpdatePrefs({ readerSize: Math.min(25, prefs.readerSize + 1) })}
            aria-label="Agrandir la taille du texte"
          >
            A+
          </button>
          <button
            className={`reader-ctrl-pill ${prefs.readerFont === 'serif' ? 'active' : ''}`}
            onClick={() =>
              onUpdatePrefs({ readerFont: prefs.readerFont === 'serif' ? 'sans' : 'serif' })
            }
          >
            <Type size={13} /> {prefs.readerFont === 'serif' ? 'Sérif' : 'Sans'}
          </button>
          <div className="theme-swatches" role="group" aria-label="Ambiance de lecture">
            <button
              className={`theme-swatch ${prefs.readerTheme === 'obsidian' ? 'active' : ''}`}
              style={{ background: '#070709' }}
              title="Obsidienne"
              aria-label="Thème Obsidienne"
              onClick={() => onUpdatePrefs({ readerTheme: 'obsidian' })}
            />
            <button
              className={`theme-swatch ${prefs.readerTheme === 'charcoal' ? 'active' : ''}`}
              style={{ background: '#171720' }}
              title="Anthracite"
              aria-label="Thème Anthracite"
              onClick={() => onUpdatePrefs({ readerTheme: 'charcoal' })}
            />
            <button
              className={`theme-swatch ${prefs.readerTheme === 'sepia' ? 'active' : ''}`}
              style={{ background: '#261e15' }}
              title="Sépia nocturne"
              aria-label="Thème Sépia nocturne"
              onClick={() => onUpdatePrefs({ readerTheme: 'sepia' })}
            />
          </div>
        </div>
      </div>

      <div className="reader-grid">
        <article className="reader-article">
          <header className="reader-article-head">
            <span className="eyebrow">
              {story.title} · CHAPITRE {chapter.number}
            </span>
            <h1>{chapter.title}</h1>
            <small style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              par {story.author} · {chapter.minutes} min de lecture · {scrollPct} %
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
              <div style={{ textAlign: 'center', color: 'var(--gold)', margin: '32px 0 12px', letterSpacing: '0.4em' }}>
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
                  <LockKeyhole size={12} /> FIN DE L’APERÇU GRATUIT
                </span>
                <h2>Débloquer le chapitre {chapter.number}</h2>
                <p>
                  Poursuivez la lecture de <em>{story.title}</em> immédiatement avec {chapter.price} pièces ou avec le
                  Pass AUREA.
                </p>
                <button className="btn btn-gold btn-shine" onClick={() => onRequestUnlock(story, chapter)}>
                  <Coins size={16} /> Débloquer · {chapter.price} pièces
                </button>
              </div>
            </>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 12,
              marginTop: 44,
              paddingTop: 24,
              borderTop: '1px solid var(--border)',
            }}
          >
            <button
              className="btn btn-ghost btn-sm"
              disabled={!prev}
              onClick={() => prev && onSelectChapter(story, prev)}
            >
              <SkipBack size={14} /> Chapitre précédent
            </button>
            <button
              className="btn btn-outline-gold btn-sm"
              disabled={!next}
              onClick={() => next && onSelectChapter(story, next)}
            >
              Chapitre suivant <SkipForward size={14} />
            </button>
          </div>
        </article>

        <aside className="watch-sidebar">
          <span className="eyebrow">CHAPITRES</span>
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
                      {ch.minutes} min · {ch.free ? 'Gratuit' : chUnlocked ? 'Débloqué' : `${ch.price} pièces`}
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
