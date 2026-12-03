import { useMemo, useState } from 'react'
import { BookOpen, Search, Sparkles } from 'lucide-react'
import { dramaCategories, dramas, stories, storyCategories, type Drama, type Story } from '../data'
import { DramaCard, StoryPosterCard, Reveal } from '../components/Shared'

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
  const [category, setCategory] = useState('Tout')
  const [tier, setTier] = useState<'Tout' | 'Originaux' | 'Nouveautés' | 'Début gratuit'>('Tout')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return dramas.filter((d) => {
      const matchQuery = `${d.title} ${d.titleAccent ?? ''} ${d.genre} ${d.synopsis}`.toLowerCase().includes(q)
      const matchCat = category === 'Tout' || d.category === category
      const matchTier =
        tier === 'Tout' ||
        (tier === 'Originaux' && d.exclusive) ||
        (tier === 'Nouveautés' && d.badge === 'Nouveau') ||
        (tier === 'Début gratuit' && d.episodes.some((e) => e.free))
      return matchQuery && matchCat && matchTier
    })
  }, [query, category, tier])

  return (
    <main className="page-container">
      <Reveal delay={0.05}>
      <div className="page-header">
        <span className="eyebrow eyebrow-rule">SÉRIES DRAMATIQUES</span>
        <h1>
          Le cinéma pensé pour <em>l’écran.</em>
        </h1>
        <p>
          Dynasties familiales, polars côtiers et romances dakaroises. Premiers épisodes gratuits.
        </p>
      </div>
      </Reveal>

      <Reveal delay={0.16}>
      <div className="filter-toolbar">
        <label className="inline-search">
          <Search size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher une série, un genre…" />
        </label>

        <div className="chip-group">
          {(['Tout', 'Originaux', 'Nouveautés', 'Début gratuit'] as const).map((item) => (
            <button key={item} className={`chip-btn ${tier === item ? 'active' : ''}`} onClick={() => setTier(item)}>
              {item}
            </button>
          ))}
        </div>
      </div>
      </Reveal>

      <Reveal delay={0.28}>
      <div className="chip-group" style={{ marginBottom: 34 }}>
        {dramaCategories.map((cat) => (
          <button key={cat} className={`chip-btn ${category === cat ? 'active' : ''}`} onClick={() => setCategory(cat)}>
            {cat}
          </button>
        ))}
      </div>
      </Reveal>

      {filtered.length > 0 ? (
        <Reveal delay={0.4} className="reveal-stagger">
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
        </Reveal>
      ) : (
        <div style={{ textAlign: 'center', padding: '96px 16px', color: 'var(--text-muted)' }}>
          <Sparkles size={40} style={{ color: 'var(--gold-dim)', marginBottom: 18, display: 'block' }} />
          <h3 style={{ fontFamily: 'var(--serif)', fontSize: 20, margin: '0 0 10px', color: 'var(--text)' }}>Aucune série ne correspond.</h3>
          <p style={{ margin: '0 0 22px', maxWidth: 320, marginLeft: 'auto', marginRight: 'auto' }}>
            Essayez d’assouplir les filtres ou de découvrir les nouveautés.
          </p>
          <button
            className="btn btn-gold btn-shine"
            onClick={() => {
              setQuery('')
              setCategory('Tout')
              setTier('Tout')
            }}
          >
            Réinitialiser les filtres
          </button>
        </div>
      )}
    </main>
  )
}

export function StoriesPage({ onOpenStory }: { onOpenStory: (s: Story) => void }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Tout')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return stories.filter((s) => {
      const matchQuery = `${s.title} ${s.author} ${s.genre} ${s.synopsis}`.toLowerCase().includes(q)
      const matchCat = category === 'Tout' || s.category === category
      return matchQuery && matchCat
    })
  }, [query, category])

  return (
    <main className="page-container">
      <Reveal delay={0.05}>
      <div className="page-header">
        <span className="eyebrow eyebrow-rule">
          <BookOpen size={12} /> HISTOIRES EN FEUILLETON
        </span>
        <h1>
          Des univers tissés <em>chapitre par chapitre.</em>
        </h1>
        <p>
          Fictions originales et romans compagnons des séries AUREA, avec aperçus gratuits.
        </p>
      </div>
      </Reveal>

      <Reveal delay={0.16}>
      <div className="filter-toolbar">
        <label className="inline-search">
          <Search size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher une histoire ou un auteur…" />
        </label>

        <div className="chip-group">
          {storyCategories.map((cat) => (
            <button key={cat} className={`chip-btn ${category === cat ? 'active' : ''}`} onClick={() => setCategory(cat)}>
              {cat}
            </button>
          ))}
        </div>
      </div>
      </Reveal>

      <Reveal delay={0.28}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 30,
          fontSize: 12.5,
          color: 'var(--text-secondary)',
        }}
      >
        <Sparkles size={14} style={{ color: 'var(--gold)' }} />
        <span>Les deux premiers chapitres sont gratuits. Chaque chapitre premium inclut un extrait offert.</span>
      </div>
      </Reveal>

      <Reveal delay={0.4} className="reveal-stagger">
      <div className="stories-catalog-grid">
        {filtered.map((story) => (
          <StoryPosterCard key={story.id} story={story} onOpen={() => onOpenStory(story)} />
        ))}
      </div>
      </Reveal>
    </main>
  )
}
