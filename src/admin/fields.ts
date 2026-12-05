export type Field = {
  name: string; label: string
  type?: 'text' | 'number' | 'textarea' | 'checkbox' | 'select' | 'file' | 'datetime-local' | 'color' | 'url'
  options?: [string, string][]; source?: string; filter?: (row: any) => boolean
  initial?: string | number | boolean; required?: boolean; accept?: string; help?: string; wide?: boolean
}

const status: Field = { name: 'status', label: 'Statut', type: 'select', initial: 'draft', required: true, options: [['draft', 'Brouillon'], ['scheduled', 'Programmé'], ['published', 'Publié']] }
const publishAt: Field = { name: 'publish_at', label: 'Mise en ligne (si programmé)', type: 'datetime-local', help: 'Heure de Dakar.' }
const image = (name: string, label: string): Field[] => [
  { name, label: `${label} (fichier)`, type: 'file', accept: 'image/*' },
  { name: `${name}_url`, label: `${label} (lien)`, type: 'url', help: 'Utilisé si aucun fichier n’est envoyé.' },
]
const work = (kind: 'series' | 'book'): Field[] => [
  { name: 'title', label: 'Titre', required: true },
  { name: 'code', label: 'Identifiant', required: true, help: 'Adresse de la page. À ne plus changer après publication.' },
  { name: 'genre', label: 'Genre affiché', required: true },
  { name: 'category', label: 'Catégorie', type: 'select', source: 'categories', filter: row => row.kind === kind, required: true },
  { name: 'synopsis', label: 'Synopsis', type: 'textarea', required: true, wide: true },
  { name: 'badge', label: 'Badge', type: 'select', source: 'badges' },
  { name: 'exclusive', label: 'Exclusivité JOTAAY', type: 'checkbox' },
  status, publishAt,
]
const part: Field[] = [
  { name: 'number', label: 'Numéro', type: 'number', required: true },
  { name: 'title', label: 'Titre', required: true },
  { name: 'is_free', label: 'Gratuit', type: 'checkbox' },
  { name: 'price', label: 'Prix en pièces', type: 'number', initial: 0, required: true, help: '0 si gratuit.' },
  status, publishAt,
]

export type Resource = {
  title: string; one: string; fields: Field[]; columns: string[]
  child?: { resource: string; parent: string }
}

export const resources: Record<string, Resource> = {
  series: {
    title: 'Séries', one: 'une série', columns: ['title', 'category', 'status'], child: { resource: 'episodes', parent: 'series' },
    fields: [...work('series'), { name: 'year', label: 'Année', type: 'number', initial: new Date().getFullYear(), required: true }, ...image('poster', 'Affiche'), ...image('banner', 'Bannière')],
  },
  books: {
    title: 'Livres', one: 'un livre', columns: ['title', 'author', 'status'], child: { resource: 'chapters', parent: 'book' },
    fields: [...work('book'), { name: 'author', label: 'Auteur', required: true }, { name: 'series', label: 'Série liée', type: 'select', source: 'series' }, { name: 'color', label: 'Couleur de couverture', type: 'color', initial: '#7a5a2e', required: true }, ...image('cover', 'Couverture'), ...image('banner', 'Bannière')],
  },
  episodes: {
    title: 'Épisodes', one: 'un épisode', columns: ['number', 'title', 'price', 'status'],
    fields: [...part, { name: 'duration', label: 'Durée en secondes', type: 'number', initial: 0, required: true }, { name: 'video', label: 'Vidéo (MP4, MOV, WebM)', type: 'file', accept: '.mp4,.mov,.webm' }, ...image('thumbnail', 'Vignette')],
  },
  chapters: {
    title: 'Chapitres', one: 'un chapitre', columns: ['number', 'title', 'price', 'status'],
    fields: [...part, { name: 'minutes', label: 'Minutes de lecture', type: 'number', initial: 1, required: true }, { name: 'content', label: 'Texte', type: 'textarea', required: true, wide: true, help: 'Séparez les paragraphes par une ligne vide.' }],
  },
  categories: {
    title: 'Catégories', one: 'une catégorie', columns: ['name', 'kind', 'position'],
    fields: [{ name: 'name', label: 'Nom', required: true }, { name: 'kind', label: 'Type', type: 'select', required: true, initial: 'series', options: [['series', 'Séries'], ['book', 'Livres']] }, { name: 'position', label: 'Ordre', type: 'number', initial: 0, required: true }],
  },
  badges: { title: 'Badges', one: 'un badge', columns: ['name'], fields: [{ name: 'name', label: 'Nom', required: true }] },
}

export const sections = ['series', 'books', 'categories', 'badges']
