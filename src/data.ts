export type VideoQuality = 'Auto (1080p)' | '1080p HD' | '720p' | '480p'

export type Episode = {
  id: string
  number: number
  title: string
  synopsis: string
  duration: string
  durationMinutes: number
  durationSeconds: number
  free: boolean
  price: number
  image: string
  previewCue: string
}

export type Drama = {
  id: string
  title: string
  subtitle: string
  genre: string
  category: string
  country: string
  ageRating: string
  seasonsCount: number
  synopsis: string
  year: number
  rating: string
  qualityBadge: string
  cast: string[]
  director: string
  image: string
  banner: string
  badge?: 'Original' | 'Nouveau'
  exclusive?: boolean
  trailerDuration: string
  trailerTagline: string
  companionStoryId?: string
  episodes: Episode[]
}

export type Chapter = {
  id: string
  number: number
  title: string
  free: boolean
  price: number
  minutes: number
  previewLine: string
  content: string[]
}

export type Story = {
  id: string
  title: string
  author: string
  genre: string
  category: string
  totalChaptersLabel: number
  synopsis: string
  rating: string
  reads: string
  cover: string
  banner: string
  accent: string
  badge?: 'Original' | 'Nouveau' | 'Feuilleton'
  exclusive?: boolean
  dramaId?: string
  chapters: Chapter[]
}

export type CoinPack = {
  id: string
  coins: number
  bonus?: string
  price: number
  label: string
  popular?: boolean
}

export type SubscriptionPlan = {
  id: 'monthly' | 'annual'
  name: string
  price: number
  period: string
  badge?: string
  savings?: string
  perks: string[]
}

const unsplash = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`

export const ARTWORK = {
  poidsHeritages: '/images/poids-heritages.jpg',
  dunesPromesses: '/images/dunes-promesses.jpg',
  houseOfSilk: '/images/house-of-silk.jpg',
  bloodAndGold: '/images/blood-and-gold.jpg',
  beforeTheTide: '/images/before-the-tide.jpg',
  midnightInDakar: '/images/midnight-in-dakar.jpg',
  theLastVow: '/images/the-last-vow.jpg',
  echoesOfGoree: unsplash('photo-1516026672322-bc52d61a55d5', 1400),
  plateauPact: unsplash('photo-1489493585363-d69421e0edd3', 1400),
  velvetHorizon: unsplash('photo-1518837695005-2083093ee35b', 1400),
  story1: unsplash('photo-1534528741775-53994a69daeb', 900),
  story2: unsplash('photo-1506794778202-cad84cf45f1d', 900),
  story3: unsplash('photo-1531123897727-8f129e1688ce', 900),
  story4: unsplash('photo-1517841905240-472988babdf9', 900),
  story5: unsplash('photo-1508214751196-bcfd4ca60f91', 900),
  story6: unsplash('photo-1524504388940-b1c1722653e1', 900),
}

export const dramas: Drama[] = [
  {
    id: 'le-poids-des-heritages',
    title: 'Le Poids des HÃ©ritages',
    subtitle: 'SÃ‰RIE SÃ‰NÃ‰GALAISE Â· ORIGINAL',
    genre: 'Drame familial',
    category: 'Drame',
    country: 'SÃ©nÃ©gal',
    ageRating: '13+',
    seasonsCount: 2,
    synopsis:
      'Ã€ Dakar, la mort du patriarche Diop rÃ©vÃ¨le des secrets de famille qui menacent lâ€™unitÃ© du clan et lâ€™avenir de son entreprise.',
    year: 2025,
    rating: '4,9',
    qualityBadge: 'HD',
    cast: ['Cheikh Ndiaye', 'AÃ¯ssatou TourÃ©', 'Abdoulaye Diop', 'NdÃ¨ye Fatou Seck'],
    director: 'Cheikh Omar Diallo',
    image: ARTWORK.poidsHeritages,
    banner: ARTWORK.poidsHeritages,
    badge: 'Original',
    exclusive: true,
    trailerDuration: '1:48',
    trailerTagline: 'Ã€ Dakar, chaque hÃ©ritage porte le poids dâ€™un serment.',
    companionStoryId: 'les-lettres-de-saint-louis',
    episodes: [
      {
        id: 'pdh-e1',
        number: 1,
        title: 'Le Testament',
        synopsis: 'La famille Diop se rÃ©unit Ã  Dakar aprÃ¨s une annonce inattendue du patriarche, qui bouleverse lâ€™Ã©quilibre Ã©tabli.',
        duration: '52 min',
        durationMinutes: 52,
        durationSeconds: 3120,
        free: true,
        price: 0,
        image: ARTWORK.bloodAndGold,
        previewCue: 'Tu crois vraiment quâ€™on peut tout cacher Ã  la famille encore longtemps ?',
      },
      {
        id: 'pdh-e2',
        number: 2,
        title: 'RivalitÃ©s',
        synopsis: 'La course Ã  la succession commence, et les alliances se dessinent dÃ©jÃ  dans lâ€™ombre.',
        duration: '51 min',
        durationMinutes: 51,
        durationSeconds: 3060,
        free: true,
        price: 0,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Personne dans cette maison ne signe sans connaÃ®tre le prix rÃ©el.',
      },
      {
        id: 'pdh-e3',
        number: 3,
        title: 'Secrets de famille',
        synopsis: 'Un secret longtemps enfoui refait surface et menace la rÃ©putation des Diop.',
        duration: '53 min',
        durationMinutes: 53,
        durationSeconds: 3180,
        free: false,
        price: 10,
        image: ARTWORK.midnightInDakar,
        previewCue: 'Le passÃ© de Plateau nâ€™a jamais vraiment quittÃ© nos murs.',
      },
      {
        id: 'pdh-e4',
        number: 4,
        title: 'Le Choix',
        synopsis: 'Face aux rÃ©vÃ©lations, chacun doit prendre position, au risque de briser dÃ©finitivement la famille.',
        duration: '50 min',
        durationMinutes: 50,
        durationSeconds: 3000,
        free: false,
        price: 10,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Demain matin, le conseil saura qui porte le nom jusquâ€™au bout.',
      },
      {
        id: 'pdh-e5',
        number: 5,
        title: 'La Maison Debout',
        synopsis: 'Lâ€™assemblÃ©e extraordinaire scelle le sort du groupe Diop face aux crÃ©anciers.',
        duration: '56 min',
        durationMinutes: 56,
        durationSeconds: 3360,
        free: false,
        price: 10,
        image: ARTWORK.theLastVow,
        previewCue: 'On ne cÃ¨de jamais ce que nos mÃ¨res ont bÃ¢ti.',
      },
    ],
  },
  {
    id: 'les-heritiers-de-dakar',
    title: 'Les HÃ©ritiers de Dakar',
    subtitle: 'SÃ‰RIE SÃ‰NÃ‰GALAISE',
    genre: 'Drame familial',
    category: 'Drame',
    country: 'SÃ©nÃ©gal',
    ageRating: '13+',
    seasonsCount: 1,
    synopsis:
      'Ã€ Dakar, la puissante famille Ndiaye voit son unitÃ© vaciller lorsque la succession du patriarche relance de vieilles rivalitÃ©s et met Ã  lâ€™Ã©preuve les liens du sang.',
    year: 2025,
    rating: '4,9',
    qualityBadge: 'HD',
    cast: ['Cheikh Ndiaye', 'AÃ¯ssatou TourÃ©', 'Abdoulaye Diop', 'NdÃ¨ye Fatou Seck', 'Pape Sarr'],
    director: 'Amina Mbengue',
    image: ARTWORK.bloodAndGold,
    banner: ARTWORK.bloodAndGold,
    badge: 'Original',
    exclusive: true,
    trailerDuration: '1:55',
    trailerTagline: 'Entre hÃ©ritage, pouvoir, amour et loyautÃ©s contrariÃ©es.',
    episodes: [
      {
        id: 'hdd-e1',
        number: 1,
        title: 'Le Testament',
        synopsis: 'La famille Ndiaye se rÃ©unit Ã  Dakar aprÃ¨s une annonce inattendue du patriarche.',
        duration: '52 min',
        durationMinutes: 52,
        durationSeconds: 3120,
        free: true,
        price: 0,
        image: ARTWORK.bloodAndGold,
        previewCue: 'Ce soir, tout change pour la maison Ndiaye.',
      },
      {
        id: 'hdd-e2',
        number: 2,
        title: 'Alliances fragiles',
        synopsis: 'Chacun tente de rallier des soutiens, mais les premiÃ¨res trahisons ne tardent pas.',
        duration: '49 min',
        durationMinutes: 49,
        durationSeconds: 2940,
        free: true,
        price: 0,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Les promesses faites au dÃ®ner sâ€™Ã©vaporent dÃ¨s lâ€™aube.',
      },
      {
        id: 'hdd-e3',
        number: 3,
        title: 'Le prix de la loyautÃ©',
        synopsis: 'Entre loyautÃ© familiale et ambitions personnelles, un choix difficile sâ€™impose.',
        duration: '50 min',
        durationMinutes: 50,
        durationSeconds: 3000,
        free: false,
        price: 10,
        image: ARTWORK.midnightInDakar,
        previewCue: 'Tu crois vraiment quâ€™on peut tout cacher Ã  la famille encore longtemps ?',
      },
      {
        id: 'hdd-e4',
        number: 4,
        title: 'RÃ©vÃ©lations',
        synopsis: 'Un secret longtemps enfoui refait surface et menace dâ€™Ã©clater la famille.',
        duration: '55 min',
        durationMinutes: 55,
        durationSeconds: 3300,
        free: false,
        price: 10,
        image: ARTWORK.theLastVow,
        previewCue: 'Chaque nom dans ce dossier a un prix.',
      },
    ],
  },
  {
    id: 'dunes-et-promesses',
    title: 'Dunes et promesses',
    subtitle: 'SÃ‰LECTION DE LA RÃ‰DACTION',
    genre: 'Fresque Â· Drame',
    category: 'Drame',
    country: 'SÃ©nÃ©gal',
    ageRating: '13+',
    seasonsCount: 1,
    synopsis:
      'Une fresque familiale ambitieuse entre tradition et modernitÃ©, au cÅ“ur du Sahel.',
    year: 2025,
    rating: '4,8',
    qualityBadge: 'HD',
    cast: ['Fatima Zahra', 'Lamine CissÃ©', 'Binta Diallo'],
    director: 'Rokhaya Niang',
    image: ARTWORK.dunesPromesses,
    banner: ARTWORK.dunesPromesses,
    badge: 'Nouveau',
    exclusive: true,
    trailerDuration: '1:36',
    trailerTagline: 'Au cÅ“ur du Sahel, nul nâ€™oublie sa terre natale.',
    episodes: [
      {
        id: 'dep-e1',
        number: 1,
        title: 'Le vent du Nord',
        synopsis: 'Awa retrouve la concession de son enfance aprÃ¨s six ans dâ€™absence.',
        duration: '46 min',
        durationMinutes: 46,
        durationSeconds: 2760,
        free: true,
        price: 0,
        image: ARTWORK.dunesPromesses,
        previewCue: 'La terre rouge garde la mÃ©moire de chaque promesse.',
      },
      {
        id: 'dep-e2',
        number: 2,
        title: 'Lâ€™oasis',
        synopsis: 'Un projet dâ€™irrigation divise les anciens et la nouvelle gÃ©nÃ©ration.',
        duration: '48 min',
        durationMinutes: 48,
        durationSeconds: 2880,
        free: true,
        price: 0,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Moderniser sans trahir les racines.',
      },
      {
        id: 'dep-e3',
        number: 3,
        title: 'Le serment des dunes',
        synopsis: 'La sÃ©cheresse oblige les deux familles rivales Ã  sâ€™unir.',
        duration: '51 min',
        durationMinutes: 51,
        durationSeconds: 3060,
        free: false,
        price: 10,
        image: ARTWORK.dunesPromesses,
        previewCue: 'Quand la nuit tombe, lâ€™horizon sâ€™Ã©claire.',
      },
      {
        id: 'dep-e4',
        number: 4,
        title: 'Les pluies dâ€™aoÃ»t',
        synopsis: 'Les premiÃ¨res pluies rÃ©vÃ¨lent qui est restÃ© fidÃ¨le Ã  la terre.',
        duration: '53 min',
        durationMinutes: 53,
        durationSeconds: 3180,
        free: false,
        price: 10,
        image: ARTWORK.echoesOfGoree,
        previewCue: 'Tout recommence lÃ  oÃ¹ le baobab veille.',
      },
    ],
  },
  {
    id: 'la-maison-de-soie',
    title: 'La Maison de Soie',
    subtitle: 'AUREA ORIGINAL Â· SÃ‰NÃ‰GAL',
    genre: 'Drame Â· Haute couture',
    category: 'Drame',
    country: 'SÃ©nÃ©gal',
    ageRating: '13+',
    seasonsCount: 2,
    synopsis:
      'Une styliste revient Ã  Dakar rÃ©clamer la direction de la maison familiale et dÃ©couvre un secret gardÃ© sous clÃ© depuis vingt ans.',
    year: 2026,
    rating: '4,9',
    qualityBadge: '4K HDR',
    cast: ['Mame Diarra Ndiaye', 'Ibrahima Gueye', 'NdÃ¨ye Fatou Sow'],
    director: 'MariÃ¨me Sylla',
    image: ARTWORK.houseOfSilk,
    banner: ARTWORK.houseOfSilk,
    badge: 'Original',
    exclusive: true,
    trailerDuration: '1:50',
    trailerTagline: 'Sous les dorures des Almadies, chaque tissu cache un pacte.',
    companionStoryId: 'le-serment-du-plateau',
    episodes: [
      {
        id: 'mds-e1',
        number: 1,
        title: 'Lâ€™atelier fermÃ©',
        synopsis: 'Aminata rouvre la salle des archives aprÃ¨s les funÃ©railles de sa tante.',
        duration: '47 min',
        durationMinutes: 47,
        durationSeconds: 2820,
        free: true,
        price: 0,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Cette robe nâ€™Ã©tait pas destinÃ©e Ã  la vente.',
      },
      {
        id: 'mds-e2',
        number: 2,
        title: 'Le fil dâ€™or',
        synopsis: 'Un acheteur anonyme propose de racheter toutes les dettes de la maison.',
        duration: '45 min',
        durationMinutes: 45,
        durationSeconds: 2700,
        free: true,
        price: 0,
        image: ARTWORK.bloodAndGold,
        previewCue: 'Pourquoi tenir autant Ã  un nom que vous ne portez pas ?',
      },
      {
        id: 'mds-e3',
        number: 3,
        title: 'DÃ©filÃ© sous tension',
        synopsis: 'Ã€ quelques heures de la prÃ©sentation, la collection principale disparaÃ®t.',
        duration: '49 min',
        durationMinutes: 49,
        durationSeconds: 2940,
        free: false,
        price: 10,
        image: ARTWORK.theLastVow,
        previewCue: 'Le spectacle aura lieu quoi quâ€™il en coÃ»te.',
      },
      {
        id: 'mds-e4',
        number: 4,
        title: 'La signature cachÃ©e',
        synopsis: 'Une lettre retrouvÃ©e dans la doublure change lâ€™ordre des hÃ©ritiers.',
        duration: '52 min',
        durationMinutes: 52,
        durationSeconds: 3120,
        free: false,
        price: 10,
        image: ARTWORK.midnightInDakar,
        previewCue: 'La vÃ©ritÃ© porte toujours la mÃªme marque.',
      },
    ],
  },
  {
    id: 'minuit-a-dakar',
    title: 'Minuit Ã  Dakar',
    subtitle: 'POLAR NOCTURNE Â· SÃ‰NÃ‰GAL',
    genre: 'Thriller Â· Polar',
    category: 'Thriller',
    country: 'SÃ©nÃ©gal',
    ageRating: '16+',
    seasonsCount: 1,
    synopsis:
      'Quand un armateur disparaÃ®t au large de la Corniche Ouest, une inspectrice obstinÃ©e remonte la piste jusquâ€™aux cercles les plus fermÃ©s du port.',
    year: 2025,
    rating: '4,8',
    qualityBadge: '4K HDR',
    cast: ['Oumar Seck', 'Khadija Sy', 'Moussa Kane'],
    director: 'Malick TourÃ©',
    image: ARTWORK.midnightInDakar,
    banner: ARTWORK.midnightInDakar,
    badge: 'Nouveau',
    exclusive: true,
    trailerDuration: '1:40',
    trailerTagline: 'Ã€ Dakar, la nuit nâ€™efface aucune trace.',
    episodes: [
      {
        id: 'mad-e1',
        number: 1,
        title: 'Quai numÃ©ro 4',
        synopsis: 'Un cargo vide accoste Ã  lâ€™aube sans son commandant.',
        duration: '48 min',
        durationMinutes: 48,
        durationSeconds: 2880,
        free: true,
        price: 0,
        image: ARTWORK.midnightInDakar,
        previewCue: 'Les camÃ©ras du port se sont Ã©teintes Ã  02h14 prÃ©cises.',
      },
      {
        id: 'mad-e2',
        number: 2,
        title: 'Le tÃ©moin de Ngor',
        synopsis: 'Un pÃªcheur accepte de parler contre protection.',
        duration: '46 min',
        durationMinutes: 46,
        durationSeconds: 2760,
        free: true,
        price: 0,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Jâ€™ai vu deux voitures noires quitter la jetÃ©e.',
      },
      {
        id: 'mad-e3',
        number: 3,
        title: 'Faux manifestes',
        synopsis: 'Lâ€™enquÃªte remonte vers une sociÃ©tÃ© Ã©cran du Plateau.',
        duration: '50 min',
        durationMinutes: 50,
        durationSeconds: 3000,
        free: false,
        price: 10,
        image: ARTWORK.theLastVow,
        previewCue: 'Ne signez pas le classement sans suite.',
      },
      {
        id: 'mad-e4',
        number: 4,
        title: 'DerniÃ¨re marÃ©e',
        synopsis: 'Confrontation dÃ©cisive sur la route des Almadies.',
        duration: '54 min',
        durationMinutes: 54,
        durationSeconds: 3240,
        free: false,
        price: 10,
        image: ARTWORK.bloodAndGold,
        previewCue: 'Il est trop tard pour faire marche arriÃ¨re.',
      },
    ],
  },
  {
    id: 'sang-de-freres',
    title: 'Sang de FrÃ¨res',
    subtitle: 'THRILLER Â· BÃ‰NIN',
    genre: 'Thriller Â· Action',
    category: 'Thriller',
    country: 'BÃ©nin',
    ageRating: '16+',
    seasonsCount: 2,
    synopsis:
      'Au cÅ“ur dâ€™un royaume familial du commerce Ã  Dantokpa, une lutte de pouvoir sans merci menace les liens du sang.',
    year: 2025,
    rating: '4,9',
    qualityBadge: '4K HDR',
    cast: ['Koffi Mensah', 'Afiavi Hounkpati', 'SÃ¨na Adjavon'],
    director: 'Gildas Dossou',
    image: ARTWORK.theLastVow,
    banner: ARTWORK.theLastVow,
    badge: 'Original',
    exclusive: true,
    trailerDuration: '1:42',
    trailerTagline: 'Deux frÃ¨res, un empire, aucune pitiÃ©.',
    episodes: [
      {
        id: 'sdf-e1',
        number: 1,
        title: 'Le port de Cotonou',
        synopsis: 'Un conteneur manquant dÃ©clenche une enquÃªte interne.',
        duration: '47 min',
        durationMinutes: 47,
        durationSeconds: 2820,
        free: true,
        price: 0,
        image: ARTWORK.theLastVow,
        previewCue: 'La pluie nâ€™efface pas les traces.',
      },
      {
        id: 'sdf-e2',
        number: 2,
        title: 'Le conseil',
        synopsis: 'Le frÃ¨re cadet remet en cause lâ€™autoritÃ© du clan.',
        duration: '49 min',
        durationMinutes: 49,
        durationSeconds: 2940,
        free: true,
        price: 0,
        image: ARTWORK.bloodAndGold,
        previewCue: 'Câ€™est moi qui tiens les comptes maintenant.',
      },
      {
        id: 'sdf-e3',
        number: 3,
        title: 'Les entrepÃ´ts de Dantokpa',
        synopsis: 'Une alliance secrÃ¨te fait basculer les nÃ©gociations.',
        duration: '51 min',
        durationMinutes: 51,
        durationSeconds: 3060,
        free: false,
        price: 10,
        image: ARTWORK.midnightInDakar,
        previewCue: 'Personne ne sort gagnant dâ€™une guerre civile.',
      },
      {
        id: 'sdf-e4',
        number: 4,
        title: 'Le trÃ´ne partagÃ©',
        synopsis: 'Le face-Ã -face final entre les deux hÃ©ritiers.',
        duration: '55 min',
        durationMinutes: 55,
        durationSeconds: 3300,
        free: false,
        price: 10,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Il ne restera quâ€™une seule signature.',
      },
    ],
  },
  {
    id: 'les-liens-de-dakar',
    title: 'Les Liens de Dakar',
    subtitle: 'SÃ‰RIE DRAMATIQUE Â· SÃ‰NÃ‰GAL',
    genre: 'Drame Â· Romance',
    category: 'Romance',
    country: 'SÃ©nÃ©gal',
    ageRating: '13+',
    seasonsCount: 1,
    synopsis:
      'Entre ambitions, secrets de famille et amours contrariÃ©s, quatre jeunes Dakarois tentent de tracer leur route dans la ville moderne.',
    year: 2025,
    rating: '4,8',
    qualityBadge: 'HD',
    cast: ['Mame Diarra Ndiaye', 'Ibrahima Gueye', 'Fatou KinÃ©'],
    director: 'MariÃ¨me Sylla',
    image: ARTWORK.echoesOfGoree,
    banner: ARTWORK.echoesOfGoree,
    badge: 'Nouveau',
    trailerDuration: '1:32',
    trailerTagline: 'Entre ambitions et sentiments, nul nâ€™Ã©chappe au passÃ©.',
    episodes: [
      {
        id: 'lld-e1',
        number: 1,
        title: 'Nouveaux dÃ©parts',
        synopsis: 'PremiÃ¨re confrontation au cabinet dâ€™architecture des Almadies.',
        duration: '42 min',
        durationMinutes: 42,
        durationSeconds: 2520,
        free: true,
        price: 0,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Certains regards ne sâ€™oublient jamais.',
      },
      {
        id: 'lld-e2',
        number: 2,
        title: 'VÃ©ritÃ©s cachÃ©es',
        synopsis: 'Une photo ancienne rÃ©vÃ¨le un lien inattendu entre les deux familles.',
        duration: '42 min',
        durationMinutes: 42,
        durationSeconds: 2520,
        free: false,
        price: 10,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Pourquoi personne ne mâ€™a parlÃ© de cette nuit-lÃ  ?',
      },
      {
        id: 'lld-e3',
        number: 3,
        title: 'Ã€ contre-courant',
        synopsis: 'Leur projet commun est menacÃ© par un chantage discret.',
        duration: '44 min',
        durationMinutes: 44,
        durationSeconds: 2640,
        free: false,
        price: 10,
        image: ARTWORK.theLastVow,
        previewCue: 'Rien ne nous fera reculer.',
      },
      {
        id: 'lld-e4',
        number: 4,
        title: 'Sur la Corniche',
        synopsis: 'Les masques tombent lors du vernissage annuel.',
        duration: '45 min',
        durationMinutes: 45,
        durationSeconds: 2700,
        free: false,
        price: 10,
        image: ARTWORK.echoesOfGoree,
        previewCue: 'Cette fois, je choisis sans regarder en arriÃ¨re.',
      },
    ],
  },
  {
    id: 'entre-deux-rives',
    title: 'Entre Deux Rives',
    subtitle: 'ROMANCE Â· CÃ”TE Dâ€™IVOIRE',
    genre: 'Romance',
    category: 'Romance',
    country: 'CÃ´te dâ€™Ivoire',
    ageRating: '13+',
    seasonsCount: 1,
    synopsis:
      'Ã€ Abidjan, deux cÅ“urs que tout oppose tentent de bÃ¢tir une histoire durable face aux pressions sociales.',
    year: 2025,
    rating: '4,7',
    qualityBadge: 'HD',
    cast: ['Coumba Ba', 'Moussa Kane', 'AÃ¯cha KonatÃ©'],
    director: 'Salimata Diallo',
    image: ARTWORK.beforeTheTide,
    banner: ARTWORK.beforeTheTide,
    trailerDuration: '1:28',
    trailerTagline: 'Deux cÅ“urs sÃ©parÃ©s par la lagune, unis par une promesse.',
    episodes: [
      {
        id: 'edr-e1',
        number: 1,
        title: 'Le pont de la lagune',
        synopsis: 'Rencontre imprÃ©vue sous une pluie dâ€™orage au Plateau.',
        duration: '40 min',
        durationMinutes: 40,
        durationSeconds: 2400,
        free: true,
        price: 0,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Deux rives, un seul battement.',
      },
      {
        id: 'edr-e2',
        number: 2,
        title: 'La promesse',
        synopsis: 'Les deux familles se rencontrent pour la premiÃ¨re fois.',
        duration: '43 min',
        durationMinutes: 43,
        durationSeconds: 2580,
        free: false,
        price: 10,
        image: ARTWORK.theLastVow,
        previewCue: 'Rien nâ€™est Ã©crit dâ€™avance.',
      },
      {
        id: 'edr-e3',
        number: 3,
        title: 'Cocody la nuit',
        synopsis: 'Un dÃ©part Ã  lâ€™Ã©tranger remet tout en question.',
        duration: '44 min',
        durationMinutes: 44,
        durationSeconds: 2640,
        free: false,
        price: 10,
        image: ARTWORK.plateauPact,
        previewCue: 'Dis-moi simplement de rester.',
      },
      {
        id: 'edr-e4',
        number: 4,
        title: 'Les deux rives',
        synopsis: 'Le choix final entre carriÃ¨re et attachement.',
        duration: '46 min',
        durationMinutes: 46,
        durationSeconds: 2760,
        free: false,
        price: 10,
        image: ARTWORK.velvetHorizon,
        previewCue: 'La lagune relie toujours ceux qui sâ€™aiment.',
      },
    ],
  },
]

export const dramaCategories = ['Tout', 'Drame', 'Thriller', 'Romance']

const makeChapter = (
  storyId: string,
  number: number,
  title: string,
  previewLine: string,
  content: string[],
  free = number <= 3
): Chapter => ({
  id: `${storyId}-c${number}`,
  number,
  title,
  free,
  price: free ? 0 : 10,
  minutes: 12 + (number % 5),
  previewLine,
  content,
})

export const stories: Story[] = [
  {
    id: 'les-lettres-de-saint-louis',
    title: 'Les Lettres de Saint-Louis',
    author: 'AÃ¯ssatou Ndiaye',
    genre: 'Roman contemporain',
    category: 'Drame',
    totalChaptersLabel: 34,
    synopsis:
      'Ã€ Saint-Louis, entre les rives du fleuve et les Ã©chos dâ€™un passÃ© colonial, Aminata retrouve une sÃ©rie de lettres qui bouleversent tout ce quâ€™elle croyait savoir sur sa famille. Dâ€™une gÃ©nÃ©ration Ã  lâ€™autre, ces mots esquissent lâ€™histoire de femmes libres, de choix courageux et dâ€™un amour que le temps nâ€™a pas effacÃ©.',
    rating: '4,9',
    reads: '148 k',
    cover: ARTWORK.story3,
    banner: ARTWORK.beforeTheTide,
    accent: '#d4af37',
    badge: 'Original',
    exclusive: true,
    dramaId: 'le-poids-des-heritages',
    chapters: [
      makeChapter(
        'les-lettres-de-saint-louis',
        1,
        'Le retour au fleuve',
        'La porte cÃ©da dans un soupir, et une bouffÃ©e dâ€™air frais, imprÃ©gnÃ©e dâ€™une lÃ©gÃ¨re odeur de linge ancien, sâ€™Ã©chappa dans le couloir.',
        [
          'La porte cÃ©da dans un soupir, et une bouffÃ©e dâ€™air frais, imprÃ©gnÃ©e dâ€™une lÃ©gÃ¨re odeur de linge ancien, sâ€™Ã©chappa dans le couloir. Aminata resta un instant sur le seuil. La chambre bleue portait bien son nom : les murs, dâ€™un bleu sourd et profond, semblaient retenir la lumiÃ¨re au lieu de la rÃ©pandre, comme sâ€™ils conservaient les secrets de ceux qui y avaient vÃ©cu avant elle.',
          'PrÃ¨s de la fenÃªtre, un bureau en bois sombre Ã©tait couvert de carnets, soigneusement empilÃ©s. Elle sâ€™en approcha, hÃ©sitante, puis en ouvrit un. Une Ã©criture fine et rÃ©guliÃ¨re courait sur la page, datÃ©e de plus de vingt ans. Ã€ mesure quâ€™elle lisait, une Ã©vidence troublante sâ€™imposa : cette maison nâ€™Ã©tait pas seulement un refuge, mais le cÅ“ur dâ€™une histoire bien plus vaste, dont elle nâ€™avait entrevu jusquâ€™ici que la surface.',
          'Dehors, le vent se leva, faisant bruisser les feuilles des filaos le long du quai. Aminata referma le carnet avec prÃ©caution. Elle savait quâ€™en poursuivant sa lecture, elle franchirait un point de non-retour. Pourtant, au lieu de reculer, elle se sentit Ã©trangement apaisÃ©e, comme si, enfin, les piÃ¨ces Ã©parses de son propre passÃ© Ã©taient sur le point de sâ€™assembler.'
        ]
      ),
      makeChapter(
        'les-lettres-de-saint-louis',
        2,
        'Une boÃ®te de lettres oubliÃ©e',
        'Sous le plancher de la galerie nord dormait un coffret fermÃ© par un ruban dorÃ© dÃ©colorÃ© par le sel du fleuve.',
        [
          'Sous le plancher de la galerie nord dormait un coffret fermÃ© par un ruban dorÃ© dÃ©colorÃ© par le sel du fleuve. Chaque enveloppe portait la date exacte de lâ€™hivernage 1968 et le timbre de Dakar-Plateau.',
          'Aminata posa les feuillets sur la table de cÃ¨dre. Ã€ travers ces lignes Ã©crites Ã  lâ€™encre violette surgissait la voix jeune de sa grand-mÃ¨re, bien plus audacieuse que la femme silencieuse quâ€™elle avait connue.',
          'Â« Si un jour quelquâ€™un retrouve ces pages, Ã©crivait-elle, sachez que je nâ€™ai jamais regrettÃ© dâ€™avoir choisi ma libertÃ© avant le nom que lâ€™on voulait mâ€™imposer. Â»'
        ]
      ),
      makeChapter(
        'les-lettres-de-saint-louis',
        3,
        'Le nom de ma grand-mÃ¨re',
        'Une signature au bas du quatriÃ¨me feuillet rÃ©vÃ©lait un nom que personne dans la famille nâ€™avait jamais prononcÃ©.',
        [
          'Au bas de la quatriÃ¨me page figurait un nom rayÃ© puis rÃ©Ã©crit deux fois. La main qui lâ€™avait tracÃ© hÃ©sitait entre le devoir et la libertÃ©.',
          'Dehors, les pirogues glissaient sur le bras du fleuve SÃ©nÃ©gal sous une lumiÃ¨re dorÃ©e. Aminata nota le nom sur un papier libre et dÃ©cida dâ€™aller interroger le vieil archiviste de lâ€™Ã®le dÃ¨s le matin.'
        ]
      ),
      makeChapter(
        'les-lettres-de-saint-louis',
        4,
        'Saint-Louis, toujours',
        'Le pont Faidherbe vibrait sous les pas du matin tandis que le passÃ© rejoignait enfin le prÃ©sent.',
        [
          'Le pont Faidherbe vibrait sous les pas du matin. Aminata comprit que certaines lettres ne sont jamais destinÃ©es Ã  Ãªtre brÃ»lÃ©es : elles attendent simplement le bon lecteur.',
          'Dans lâ€™ancien immeuble face au fleuve, un vieux registre confirma lâ€™existence dâ€™une seconde branche de la famille restÃ©e discrÃ¨te pendant quarante ans.'
        ],
        false
      ),
      makeChapter(
        'les-lettres-de-saint-louis',
        5,
        'Les silences de la maison',
        'Dans lâ€™ancien salon donnant sur la langue de Barbarie, chaque mur gardait lâ€™Ã©cho dâ€™un adieu.',
        [
          'La brume montait de lâ€™ocÃ©an, effaÃ§ant la frontiÃ¨re entre les quais et le ciel. Sur la table, la derniÃ¨re lettre restait ouverte.',
          'Ce soir-lÃ , pour la premiÃ¨re fois, la maison ne semblait plus vide.'
        ],
        false
      ),
    ],
  },
  {
    id: 'carnets-de-lagos',
    title: 'Carnets de Lagos',
    author: 'Fatou CissÃ©',
    genre: 'Chronique Â· Feuilleton',
    category: 'Romance',
    totalChaptersLabel: 25,
    synopsis:
      'Journal dâ€™une styliste dakaroise partie lancer sa premiÃ¨re collection entre Victoria Island et le Plateau, entre rivalitÃ©s crÃ©atives et amour inattendu.',
    rating: '4,8',
    reads: '112 k',
    cover: ARTWORK.story1,
    banner: ARTWORK.houseOfSilk,
    accent: '#d4af37',
    badge: 'Feuilleton',
    chapters: [
      makeChapter('carnets-de-lagos', 1, 'ArrivÃ©e sur lâ€™Ã®le', 'PremiÃ¨re nuit face Ã  la lagune Ã©clairÃ©e.', [
        'Lagos ne dort jamais, et mes carnets non plus. Depuis la terrasse du quatriÃ¨me Ã©tage, les lumiÃ¨res de Victoria Island dessinent un ruban dâ€™or sur lâ€™eau sombre.',
        'Demain Ã  neuf heures, je prÃ©sente mes croquis devant la maison de couture la plus exigeante de la cÃ´te.'
      ]),
      makeChapter('carnets-de-lagos', 2, 'Atelier 14', 'Des tissus indigo arrivent par bateau de Saint-Louis.', [
        'Chaque motif raconte une traversÃ©e. Lorsque Tunde a posÃ© la main sur la soie teinte Ã  la main, le silence sâ€™est fait dans toute la piÃ¨ce.',
        'Il nâ€™a prononcÃ© quâ€™une phrase : Â« Vous ne venez pas vendre des vÃªtements, vous venez raconter une lignÃ©e. Â»'
      ]),
      makeChapter('carnets-de-lagos', 3, 'Le dÃ©filÃ©', 'Dix minutes avant lâ€™ouverture des portes.', [
        'Sous les projecteurs, le trac laisse place Ã  la grÃ¢ce. Les mannequins sâ€™avancent lentement au rythme des cordes.'
      ]),
      makeChapter('carnets-de-lagos', 4, 'Minuit Ã  Ikoyi', 'Une proposition inattendue change lâ€™avenir de la maison.', [
        'Signer pour trois ans Ã  Lagos ou rentrer Ã  Dakar reprendre lâ€™atelier familial : le choix doit Ãªtre fait avant lundi.'
      ], false),
      makeChapter('carnets-de-lagos', 5, 'La derniÃ¨re page du carnet', 'Un billet dâ€™avion ouvert sur le bureau.', [
        'Certaines villes vous retiennent par ce que vous y devenez.'
      ], false),
    ],
  },
  {
    id: 'saison-a-abidjan',
    title: 'Saison Ã  Abidjan',
    author: 'Moustapha Diop',
    genre: 'Drame Â· Contemporain',
    category: 'Drame',
    totalChaptersLabel: 18,
    synopsis:
      'Entre Cocody et le Plateau, un jeune architecte dÃ©couvre que son premier grand chantier cache une bataille dâ€™influence impliquant sa propre famille.',
    rating: '4,7',
    reads: '89 k',
    cover: ARTWORK.story2,
    banner: ARTWORK.plateauPact,
    accent: '#d4af37',
    badge: 'Nouveau',
    chapters: [
      makeChapter('saison-a-abidjan', 1, 'Les tours de verre', 'Le soleil reflÃ©tÃ© sur la lagune Ã‰briÃ©.', [
        'Chaque plan dessinÃ© porte un compromis invisible. Ã€ vingt-neuf ans, Ibrahim pensait bÃ¢tir un centre culturel ; il ignorait quâ€™on lâ€™utilisait pour effacer lâ€™histoire dâ€™un quartier entier.'
      ]),
      makeChapter('saison-a-abidjan', 2, 'Le dossier manquant', 'Une signature manque sur lâ€™acte foncier.', [
        'La nuit tombe sur Cocody. Dans les archives du cabinet, la page trois du contrat a Ã©tÃ© remplacÃ©e.'
      ]),
      makeChapter('saison-a-abidjan', 3, 'Sous lâ€™orage', 'RÃ©vÃ©lations au huitiÃ¨me Ã©tage.', [
        'Rien nâ€™est laissÃ© au hasard dans cette ville qui pousse plus vite que la mÃ©moire.'
      ]),
      makeChapter('saison-a-abidjan', 4, 'La ligne dâ€™horizon', 'Choisir entre le silence et lâ€™intÃ©gritÃ©.', [
        'Il posa les plans sur la table du conseil, face Ã  son mentor.'
      ], false),
    ],
  },
  {
    id: 'un-ete-a-lome',
    title: 'Un Ã©tÃ© Ã  LomÃ©',
    author: 'Khadija Sy',
    genre: 'Romance Â· LittÃ©raire',
    category: 'Romance',
    totalChaptersLabel: 20,
    synopsis:
      'Un Ã©tÃ© le long du boulevard de la Marina oÃ¹ deux anciens amis de facultÃ© se retrouvent dix ans plus tard, avec tout ce quâ€™ils ne se sont jamais dit.',
    rating: '4,8',
    reads: '94 k',
    cover: ARTWORK.story4,
    banner: ARTWORK.beforeTheTide,
    accent: '#d4af37',
    badge: 'Feuilleton',
    chapters: [
      makeChapter('un-ete-a-lome', 1, 'Le boulevard du littoral', 'La brise salÃ©e ramÃ¨ne les souvenirs dâ€™Ã©tÃ©.', [
        'Dix ans passent vite sur le sable chaud. Quand SÃ©nam lâ€™a aperÃ§u devant lâ€™ancien hÃ´tel du bord de mer, elle a su que son sÃ©jour durerait plus longtemps que prÃ©vu.'
      ]),
      makeChapter('un-ete-a-lome', 2, 'Le vieux cinÃ©ma', 'Une projection en plein air ravive les promesses.', [
        'Les lumiÃ¨res sâ€™Ã©teignent et les deux mains se frÃ´lent comme Ã  vingt ans.'
      ]),
      makeChapter('un-ete-a-lome', 3, 'Les heures calmes', 'Un cafÃ© pris au lever du soleil.', [
        'Ils avaient passÃ© une dÃ©cennie Ã  parler dâ€™autres choses pour Ã©viter lâ€™essentiel.'
      ]),
      makeChapter('un-ete-a-lome', 4, 'Dernier soir', 'Avant le vol du dimanche matin.', [
        'Certains mots ne peuvent plus attendre.'
      ], false),
    ],
  },
  {
    id: 'le-serment-du-plateau',
    title: 'Le Serment du Plateau',
    author: 'Cheikh Tidiane Mbaye',
    genre: 'Drame Â· Roman compagnon',
    category: 'Drame',
    totalChaptersLabel: 22,
    synopsis:
      'Lâ€™histoire parallÃ¨le de La Maison de Soie : les vingt annÃ©es qui ont prÃ©cÃ©dÃ© le retour dâ€™Aminata, racontÃ©es par celle qui tenait les registres.',
    rating: '4,9',
    reads: '104 k',
    cover: ARTWORK.story5,
    banner: ARTWORK.bloodAndGold,
    accent: '#d4af37',
    badge: 'Original',
    exclusive: true,
    dramaId: 'la-maison-de-soie',
    chapters: [
      makeChapter('le-serment-du-plateau', 1, 'Lâ€™hiver 2004', 'Avant les lumiÃ¨res des Almadies, tout a commencÃ© rue Carnot.', [
        'Nous nâ€™avions que trois machines Ã  coudre et la certitude quâ€™aucune autre maison Ã  Dakar ne travaillerait le basin comme nous.'
      ]),
      makeChapter('le-serment-du-plateau', 2, 'La clause secrÃ¨te', 'Une signature apposÃ©e tard dans la nuit.', [
        'Ce soir-lÃ , pour sauver lâ€™atelier, nous avons promis de ne jamais rÃ©vÃ©ler le nom du premier commanditaire.'
      ]),
      makeChapter('le-serment-du-plateau', 3, 'Lâ€™envoi vers Paris', 'Une caisse scellÃ©e quitte le port.', [
        'Dix ans plus tard, la mÃªme Ã©toffe rÃ©apparaÃ®t sous un autre nom.'
      ]),
      makeChapter('le-serment-du-plateau', 4, 'Le retour de la niÃ¨ce', 'Les clÃ©s changent de main.', [
        'Aminata ouvrait enfin la porte que jâ€™avais gardÃ©e fermÃ©e.'
      ], false),
    ],
  },
  {
    id: 'les-nuits-de-goree',
    title: 'Les Nuits de GorÃ©e',
    author: 'Mariama BÃ¢-Sall',
    genre: 'Historique Â· Romance',
    category: 'Romance',
    totalChaptersLabel: 16,
    synopsis:
      'Sur lâ€™Ã®le face Ã  Dakar, une restauratrice dâ€™archives musicales retrouve la trace dâ€™une correspondance perdue des annÃ©es 1970.',
    rating: '4,8',
    reads: '76 k',
    cover: ARTWORK.story6,
    banner: ARTWORK.echoesOfGoree,
    accent: '#d4af37',
    badge: 'Nouveau',
    chapters: [
      makeChapter('les-nuits-de-goree', 1, 'La derniÃ¨re chaloupe', 'Le soleil sâ€™effondre derriÃ¨re le cap Manuel.', [
        'Sur le quai, les voix baissent dÃ¨s que le dernier bateau sâ€™Ã©loigne vers Dakar. Câ€™est lâ€™heure oÃ¹ lâ€™Ã®le appartient Ã  ses habitants et Ã  ses vieux disques de vinyle.'
      ]),
      makeChapter('les-nuits-de-goree', 2, 'La bande magnÃ©tique', 'Une voix enregistrÃ©e en 1974.', [
        'Entre deux grÃ©sillements surgit une mÃ©lodie inachevÃ©e et une dÃ©dicace murmurÃ©e.'
      ]),
      makeChapter('les-nuits-de-goree', 3, 'La maison rose', 'Sous la vÃ©randa, les fenÃªtres donnent sur le large.', [
        'Chaque note manquante rapprochait Awa de celui qui avait quittÃ© lâ€™Ã®le.'
      ]),
      makeChapter('les-nuits-de-goree', 4, 'Lâ€™accord final', 'La restitution devant les habitants de lâ€™Ã®le.', [
        'La musique retrouve enfin son nom.'
      ], false),
    ],
  },
]

export const storyCategories = ['Tout', 'Drame', 'Romance']

const coinPacksBase: CoinPack[] = [
  { id: 'pack-starter', coins: 20, price: 500, label: 'DÃ©couverte' },
  { id: 'pack-popular', coins: 50, bonus: '+10 offerts', price: 1000, label: 'Populaire', popular: true },
  { id: 'pack-cinema', coins: 120, bonus: '+25 offerts', price: 2000, label: 'CinÃ©phile' },
  { id: 'pack-patron', coins: 350, bonus: '+80 offerts', price: 5000, label: 'MÃ©cÃ¨ne AUREA' },
]

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'monthly',
    name: 'AccÃ¨s mensuel',
    price: 3000,
    period: 'mois',
    badge: 'RECOMMANDÃ‰',
    perks: [
      'AccÃ¨s illimitÃ© Ã  toutes les sÃ©ries vidÃ©o et fictions Ã©crites pendant 1 mois',
      'De nouveaux Ã©pisodes et chapitres chaque semaine',
      'Streaming HD et liseuse papier ivoire sur tous vos appareils',
      'Paiement instantanÃ© via Wave ou Orange Money',
    ],
  },
  {
    id: 'annual',
    name: 'AccÃ¨s annuel',
    price: 28000,
    period: 'an',
    savings: 'âˆ’22 %',
    perks: [
      '12 mois dâ€™accÃ¨s illimitÃ© Ã  tout le catalogue vidÃ©o & Ã©criture',
      '50 crÃ©dits offerts sur votre portefeuille',
      'AccÃ¨s prioritaire aux avant-premiÃ¨res AUREA',
    ],
  },
]

export const videoQualities: VideoQuality[] = ['Auto (1080p)', '1080p HD', '720p', '480p']

export const coinPacks = coinPacksBase

export async function loadCatalog() {
  // Compatibility hook: admin branch expects this. Aurea data is bundled locally.
  return { dramas, stories, coinPacks: coinPacksBase }
}

