import { useMemo, useState } from 'react'
import { BookOpen, Search, Sparkles } from 'lucide-react'
import { dramaCategories, dramas, stories, storyCategories, type Drama, type Story } from '../data'
import { DramaCard, StoryPosterCard } from '../components/Shared'

export function DramasPage({
  savedDramas,
  onToggleSaveDrama,
  onOpenDrama,
}: {
  savedDramas: string[]
  onToggleSaveDrama: (id: string) => void
  onOpenDrama: (d: Drama) => void
}) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [tier, setTier] = useState<'All' | 'Originals' | 'New' | 'Free Start'>('All')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return dramas.filter((d) => {
      const matchQuery = `${d.title} ${d.titleAccent ?? ''} ${d.genre} ${d.synopsis}`.toLowerCase().includes(q)
      const matchCat = category === 'All' || d.category === category
      const matchTier =
        tier === 'All' ||
        (tier === 'Originals' && d.exclusive) ||
        (tier === 'New' && d.badge === 'New') ||
        (tier === 'Free Start' && d.episodes.some((e) => e.free))
      return matchQuery && matchCat && matchTier
    })
  }, [query, category, tier])

  return (
    <main className="page-container">
      <div className="page-header">
        <span className="eyebrow eyebrow-rule">VIDEO DRAMAS · 75% CORE EXPERIENCE</span>
        <h1>
          Prestige stories for <em>the screen.</em>
        </h1>
        <p>
          High-stakes family dynasties, coastal noir, and Dakar romance. Stream opening episodes free and unlock
          premium chapters anytime.
        </p>
      </div>

      <div className="filter-toolbar">
        <label className="inline-search">
          <Search size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter dramas, cast, genres…" />
        </label>

        <div className="chip-group">
          {(['All', 'Originals', 'New', 'Free Start'] as const).map((item) => (
            <button key={item} className={`chip-btn ${tier === item ? 'active' : ''}`} onClick={() => setTier(item)}>
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="chip-group" style={{ marginBottom: 26 }}>
        {dramaCategories.map((cat) => (
          <button key={cat} className={`chip-btn ${category === cat ? 'active' : ''}`} onClick={() => setCategory(cat)}>
            {cat}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="drama-grid-4">
          {filtered.map((drama) => (
            <DramaCard
              key={drama.id}
              drama={drama}
              saved={savedDramas.includes(drama.id)}
              onToggleSave={() => onToggleSaveDrama(drama.id)}
              onOpen={() => onOpenDrama(drama)}
            />
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '64px 16px', color: 'var(--text-muted)' }}>
          <p>No dramas match your current filters.</p>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setQuery('')
              setCategory('All')
              setTier('All')
            }}
          >
            Reset filters
          </button>
        </div>
      )}
    </main>
  )
}

export function StoriesPage({ onOpenStory }: { onOpenStory: (s: Story) => void }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return stories.filter((s) => {
      const matchQuery = `${s.title} ${s.author} ${s.genre} ${s.synopsis}`.toLowerCase().includes(q)
      const matchCat = category === 'All' || s.category === category
      return matchQuery && matchCat
    })
  }, [query, category])

  return (
    <main className="page-container">
      <div className="page-header">
        <span className="eyebrow eyebrow-rule">
          <BookOpen size={12} /> WRITTEN STORIES · SERIALIZED FICTION
        </span>
        <h1>
          Worlds crafted <em>chapter by chapter.</em>
        </h1>
        <p>
          Read original serialized fiction and companion novellas to AUREA dramas, with generous free previews and
          comfortable night typography.
        </p>
      </div>

      <div className="filter-toolbar">
        <label className="inline-search">
          <Search size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search stories or authors…" />
        </label>

        <div className="chip-group">
          {storyCategories.map((cat) => (
            <button key={cat} className={`chip-btn ${category === cat ? 'active' : ''}`} onClick={() => setCategory(cat)}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 24,
          fontSize: 12.5,
          color: 'var(--text-secondary)',
        }}
      >
        <Sparkles size={14} style={{ color: 'var(--gold)' }} />
        <span>Chapters 1 &amp; 2 of every series are free. Premium chapters include a free opening preview.</span>
      </div>

      <div className="stories-catalog-grid">
        {filtered.map((story) => (
          <StoryPosterCard key={story.id} story={story} onOpen={() => onOpenStory(story)} />
        ))}
      </div>
    </main>
  )
}
