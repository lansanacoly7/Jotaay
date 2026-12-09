export type Field = {
  name: string; label: string
  type?: 'text' | 'number' | 'textarea' | 'checkbox' | 'select' | 'file' | 'datetime-local' | 'color' | 'url'
  options?: [string, string][]; source?: string; filter?: (row: any) => boolean
  initial?: string | number | boolean; required?: boolean; accept?: string; help?: string; wide?: boolean
}

const status: Field = { name: 'status', label: 'Statut', type: 'select', initial: 'published', required: true, options: [['draft', 'Brouillon'], ['published', 'Publié']] }

const drama: Field[] = [
  { name: 'title', label: 'Titre', required: true },
  { name: 'id', label: 'Identifiant (slug)', help: "Ex: le-poids-des-heritages. Laisser vide pour générer." },
  { name: 'subtitle', label: 'Sous-titre', initial: 'JOTAAY ORIGINAL' },
  { name: 'genre', label: 'Genre', required: true },
  { name: 'category', label: 'Catégorie', required: true },
  { name: 'country', label: 'Pays', initial: 'Sénégal' },
  { name: 'year', label: 'Année', type: 'number', initial: 2026 },
  { name: 'rating', label: 'Note', initial: '4,8' },
  { name: 'qualityBadge', label: 'Badge qualité', initial: 'HD' },
  { name: 'director', label: 'Réalisateur' },
  { name: 'cast', label: 'Casting (séparé par des virgules)' },
  { name: 'synopsis', label: 'Description', type: 'textarea', required: true, wide: true },
  { name: 'trailerDuration', label: 'Durée bande-annonce', initial: '1:45' },
  { name: 'trailerTagline', label: 'Accroche bande-annonce' },
  { name: 'trailerUrl', label: 'URL bande-annonce (mp4)', type: 'url' },
  { name: 'image', label: 'Affiche (URL)', type: 'url', required: true },
  { name: 'banner', label: 'Bannière (URL)', type: 'url', required: true },
  { name: 'badge', label: 'Badge', type: 'select', options: [['', '- Aucun -'], ['Original', 'Original'], ['Nouveau', 'Nouveau']] },
  { name: 'exclusive', label: 'Exclusif', type: 'checkbox' },
  status,
]

const story: Field[] = [
  { name: 'title', label: 'Titre', required: true },
  { name: 'id', label: 'Identifiant (slug)', help: 'Laisser vide pour générer.' },
  { name: 'author', label: 'Auteur', required: true },
  { name: 'genre', label: 'Genre', required: true },
  { name: 'category', label: 'Catégorie', required: true },
  { name: 'synopsis', label: 'Description', type: 'textarea', required: true, wide: true },
  { name: 'cover', label: 'Couverture (URL)', type: 'url', required: true },
  { name: 'banner', label: 'Bannière (URL)', type: 'url', required: true },
  { name: 'rating', label: 'Note', initial: '4,8' },
  { name: 'reads', label: 'Lectures', initial: '0' },
  { name: 'accent', label: 'Couleur accent', initial: '#d4af37' },
  { name: 'badge', label: 'Badge', type: 'select', options: [['', '- Aucun -'], ['Original', 'Original'], ['Nouveau', 'Nouveau'], ['Feuilleton', 'Feuilleton']] },
  { name: 'exclusive', label: 'Exclusif', type: 'checkbox' },
  status,
]

export const resources: Record<string, { label: string; one: string; endpoint: string; fields: Field[]; columns: string[] }> = {
  series: { label: 'Séries', one: 'une série', endpoint: 'admin/dramas', columns: ['title', 'category', 'genre', 'status'], fields: drama },
  books: { label: 'Histoires', one: 'une histoire', endpoint: 'admin/stories', columns: ['title', 'author', 'category', 'status'], fields: story },
  episodes: {
    label: 'Épisodes', one: 'un épisode', endpoint: 'admin/episodes', columns: ['title', 'dramaId', 'number', 'status'],
    fields: [
      { name: 'dramaId', label: 'Série', type: 'select', source: 'admin/dramas', required: true },
      { name: 'title', label: 'Titre', required: true },
      { name: 'number', label: 'Numéro', type: 'number', required: true },
      { name: 'seasonNumber', label: 'Saison', type: 'number', initial: 1 },
      { name: 'synopsis', label: 'Résumé', type: 'textarea', wide: true },
      { name: 'duration', label: 'Durée (affichée)', initial: '10 min' },
      { name: 'durationMinutes', label: 'Minutes', type: 'number', initial: 10 },
      { name: 'durationSeconds', label: 'Secondes', type: 'number', initial: 600 },
      { name: 'free', label: 'Gratuit', type: 'checkbox', initial: true },
      { name: 'price', label: 'Prix (crédits)', type: 'number', initial: 0 },
      { name: 'image', label: 'Image (URL)', type: 'url', required: true },
      { name: 'streamUrl', label: 'URL vidéo (mp4)', type: 'url' },
      { name: 'previewCue', label: 'Accroche preview' },
      status,
    ],
  },
  chapters: {
    label: 'Chapitres', one: 'un chapitre', endpoint: 'admin/chapters', columns: ['title', 'storyId', 'number', 'status'],
    fields: [
      { name: 'storyId', label: 'Histoire', type: 'select', source: 'admin/stories', required: true },
      { name: 'title', label: 'Titre', required: true },
      { name: 'number', label: 'Numéro', type: 'number', required: true },
      { name: 'previewLine', label: 'Accroche', type: 'textarea', wide: true },
      { name: 'content', label: 'Contenu (un paragraphe par ligne vide)', type: 'textarea', wide: true },
      { name: 'minutes', label: 'Minutes de lecture', type: 'number', initial: 10 },
      { name: 'free', label: 'Gratuit', type: 'checkbox', initial: true },
      { name: 'price', label: 'Prix (crédits)', type: 'number', initial: 0 },
      status,
    ],
  },
}
