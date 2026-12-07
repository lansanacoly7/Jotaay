import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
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
  const [filter, setFilter] = useState('Tout')

  const filters = [...dramaCategories, 'Originaux']

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return dramas.filter((d) => {
      const matchQuery = `${d.title} ${d.genre} ${d.country} ${d.synopsis}`.toLowerCase().includes(q)
      const matchFilter =
        filter === 'Tout' ||
        (filter === 'Originaux' ? Boolean(d.exclusive) : d.category === filter)
      return matchQuery && matchFilter
    })
  }, [query, filter])

  return (
    <main className="page-container">
      <div className="page-header">
        <span className="eyebrow">PARTIE VIDÉO · SÉRIES DRAMATIQUES</span>
        <h1>Le cinéma pensé pour l’écran.</h1>
        <p>
          {dramas.length} séries dramatiques, polars côtiers et romances. Premiers épisodes en accès libre.
        </p>
      </div>

      <div className="filter-toolbar" style={{ marginBottom: 34 }}>
        <label className="inline-search">
          <Search size={15} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher une série, un pays…" />
        </label>

        <div className="chip-group">
          {filters.map((item) => (
            <button key={item} className={`chip-btn ${filter === item ? 'active' : ''}`} onClick={() => setFilter(item)}>
              {item}
            </button>
          ))}
        </div>
      </div>

      {filter === 'Tout' && !query.trim() ? (
        <div className="catalog-sections">
          {(['Drame', 'Thriller', 'Romance', 'Originaux'] as const).map((theme) => {
            const items = dramas.filter(
              (d) => d.category === theme || d.genre.toLowerCase().includes(theme.toLowerCase()),
            )
            if (items.length === 0) return null
            return (
              <section key={theme} className="catalog-theme-section">
                <h2 className="catalog-theme-title">{theme}</h2>
                <div className="drama-grid-4">
                  {items.map((drama) => (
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
            )
          })}
        </div>
      ) : filtered.length > 0 ? (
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
        <div style={{ textAlign: 'center', padding: '72px 16px', color: 'var(--text-muted)' }}>
          <p>Aucune série ne correspond à votre recherche.</p>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setQuery('')
              setFilter('Tout')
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
      <div className="page-header">
        <span className="eyebrow">PARTIE ÉCRITURE · FEUILLETONS LITTÉRAIRES</span>
        <h1>Des univers tissés chapitre par chapitre.</h1>
        <p>
          {stories.length} romans et feuilletons originaux avec liseuse papier ivoire et aperçus gratuits.
        </p>
      </div>

      <div className="filter-toolbar" style={{ marginBottom: 34 }}>
        <label className="inline-search">
          <Search size={15} />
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

      {category === 'Tout' && !query.trim() ? (
        <div className="catalog-sections">
          {(['Drame', 'Romance'] as const).map((theme) => {
            const items = stories.filter(
              (s) => s.category === theme || s.genre.toLowerCase().includes(theme.toLowerCase()),
            )
            if (items.length === 0) return null
            return (
              <section key={theme} className="catalog-theme-section">
                <h2 className="catalog-theme-title">{theme}</h2>
                <div className="stories-catalog-grid">
                  {items.map((story) => (
                    <StoryPosterCard key={story.id} story={story} onOpen={() => onOpenStory(story)} />
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        <div className="stories-catalog-grid">
          {filtered.map((story) => (
            <StoryPosterCard key={story.id} story={story} onOpen={() => onOpenStory(story)} />
          ))}
        </div>
      )}
    </main>
  )
}
