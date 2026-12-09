export type Field = {
  name: string; label: string
  type?: 'text' | 'number' | 'textarea' | 'checkbox' | 'select' | 'image' | 'video' | 'color' | 'list' | 'paragraphs'
  options?: [string, string][]; source?: string; nullable?: boolean
  initial?: string | number | boolean; required?: boolean; help?: string; wide?: boolean
}

const published: Field = { name: 'is_published', label: 'Publié sur le site', type: 'checkbox', initial: false, help: 'Décoché : brouillon, invisible pour les visiteurs.' }
const image = (name: string, label: string, help?: string): Field => ({ name, label, type: 'image', required: true, wide: true, help })
const badge = (...names: string[]): Field => ({ name: 'badge', label: 'Badge', type: 'select', nullable: true, options: names.map(n => [n, n]) })
const price = (what: string): Field[] => [
  { name: 'free', label: 'Gratuit', type: 'checkbox' },
  { name: 'price', label: 'Prix en crédits', type: 'number', initial: 0, required: true, help: `0 si ${what} est gratuit.` },
]

export type Resource = {
  title: string; one: string; fields: Field[]; columns: string[]
  child?: { resource: string; parent: string }
  /** Identifiant proposé tant qu'on ne l'a pas modifié à la main. */
  autoId: (values: Record<string, any>, parent?: string) => string
}

export const slug = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80)
const idField: Field = { name: 'id', label: 'Identifiant', required: true, help: 'Adresse de la page. Ne se change plus après création.' }

export const resources: Record<string, Resource> = {
  dramas: {
    title: 'Séries', one: 'une série', columns: ['title', 'category', 'year'], child: { resource: 'episodes', parent: 'drama' },
    autoId: v => slug(v.title ?? ''),
    fields: [
      published,
      { name: 'title', label: 'Titre', required: true }, idField,
      { name: 'subtitle', label: 'Sous-titre', required: true },
      { name: 'genre', label: 'Genre affiché', required: true }, { name: 'category', label: 'Catégorie', required: true },
      { name: 'country', label: 'Pays', required: true }, { name: 'director', label: 'Réalisation', required: true },
      { name: 'cast', label: 'Distribution', type: 'list', help: 'Noms séparés par des virgules.', wide: true },
      { name: 'synopsis', label: 'Synopsis', type: 'textarea', required: true, wide: true },
      { name: 'year', label: 'Année', type: 'number', initial: new Date().getFullYear(), required: true },
      { name: 'seasons_count', label: 'Saisons', type: 'number', initial: 1, required: true },
      { name: 'age_rating', label: 'Âge minimum', initial: '13+', required: true },
      { name: 'rating', label: 'Note affichée', initial: '4,8', required: true },
      { name: 'quality_badge', label: 'Qualité', initial: 'HD', required: true },
      badge('Original', 'Nouveau'),
      { name: 'exclusive', label: 'Exclusivité JOTAAY', type: 'checkbox' },
      { name: 'display_order', label: 'Ordre d’affichage', type: 'number', initial: 0, required: true },
      { name: 'companion_story_id', label: 'Histoire liée', type: 'select', source: 'stories', nullable: true },
      image('image', 'Affiche', 'Format vertical.'), image('banner', 'Bannière', 'Format large.'),
      { name: 'trailer_duration', label: 'Durée de la bande-annonce', initial: '1:45', required: true },
      { name: 'trailer_tagline', label: 'Accroche de la bande-annonce', wide: true },
      { name: 'trailer_url', label: 'Bande-annonce (vidéo)', type: 'video', nullable: true, wide: true },
    ],
  },
  stories: {
    title: 'Histoires', one: 'une histoire', columns: ['title', 'author', 'category'], child: { resource: 'chapters', parent: 'story' },
    autoId: v => slug(v.title ?? ''),
    fields: [
      published,
      { name: 'title', label: 'Titre', required: true }, idField,
      { name: 'author', label: 'Auteur', required: true },
      { name: 'genre', label: 'Genre affiché', required: true }, { name: 'category', label: 'Catégorie', required: true },
      { name: 'synopsis', label: 'Synopsis', type: 'textarea', required: true, wide: true },
      { name: 'total_chapters_label', label: 'Nombre de chapitres annoncé', type: 'number', initial: 10, required: true },
      { name: 'rating', label: 'Note affichée', initial: '4,8', required: true },
      { name: 'reads', label: 'Lectures affichées', initial: '0', required: true },
      { name: 'accent', label: 'Couleur d’accent', type: 'color', initial: '#d4af37', required: true },
      badge('Original', 'Nouveau', 'Feuilleton'),
      { name: 'exclusive', label: 'Exclusivité JOTAAY', type: 'checkbox' },
      { name: 'drama', label: 'Série liée', type: 'select', source: 'dramas', nullable: true },
      { name: 'display_order', label: 'Ordre d’affichage', type: 'number', initial: 0, required: true },
      image('cover', 'Couverture', 'Format vertical.'), image('banner', 'Bannière', 'Format large.'),
    ],
  },
  episodes: {
    title: 'Épisodes', one: 'un épisode', columns: ['number', 'title', 'price'],
    autoId: (v, parent) => `${parent}-s${v.season_number || 1}e${v.number || ''}`,
    fields: [
      published,
      { name: 'season_number', label: 'Saison', type: 'number', initial: 1, required: true },
      { name: 'number', label: 'Numéro', type: 'number', required: true },
      { name: 'title', label: 'Titre', required: true }, idField,
      { name: 'synopsis', label: 'Synopsis', type: 'textarea', required: true, wide: true },
      { name: 'duration_seconds', label: 'Durée en secondes', type: 'number', required: true, help: 'Le format 12:34 est calculé tout seul.' },
      ...price('cet épisode'),
      { name: 'preview_cue', label: 'Accroche (épisodes payants)', wide: true },
      image('image', 'Vignette'),
      { name: 'stream_url', label: 'Vidéo de l’épisode', type: 'video', nullable: true, wide: true, help: 'MP4, MOV ou WebM.' },
    ],
  },
  chapters: {
    title: 'Chapitres', one: 'un chapitre', columns: ['number', 'title', 'price'],
    autoId: (v, parent) => `${parent}-${v.number || ''}`,
    fields: [
      published,
      { name: 'number', label: 'Numéro', type: 'number', required: true },
      { name: 'title', label: 'Titre', required: true }, idField,
      ...price('ce chapitre'),
      { name: 'minutes', label: 'Minutes de lecture', type: 'number', initial: 10, required: true },
      { name: 'preview_line', label: 'Extrait affiché avant achat', type: 'textarea', required: true, wide: true },
      { name: 'content', label: 'Texte', type: 'paragraphs', required: true, wide: true, help: 'Séparez les paragraphes par une ligne vide.' },
    ],
  },
}
