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
  hasVideo?: boolean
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
    title: 'Le Poids des Héritages',
    subtitle: 'SÉRIE SÉNÉGALAISE · ORIGINAL',
    genre: 'Drame familial',
    category: 'Drame',
    country: 'Sénégal',
    ageRating: '13+',
    seasonsCount: 2,
    synopsis:
      'À Dakar, la mort du patriarche Diop révèle des secrets de famille qui menacent l’unité du clan et l’avenir de son entreprise.',
    year: 2025,
    rating: '4,9',
    qualityBadge: 'HD',
    cast: ['Cheikh Ndiaye', 'Aïssatou Touré', 'Abdoulaye Diop', 'Ndèye Fatou Seck'],
    director: 'Cheikh Omar Diallo',
    image: ARTWORK.poidsHeritages,
    banner: ARTWORK.poidsHeritages,
    badge: 'Original',
    exclusive: true,
    trailerDuration: '1:48',
    trailerTagline: 'À Dakar, chaque héritage porte le poids d’un serment.',
    companionStoryId: 'les-lettres-de-saint-louis',
    episodes: [
      {
        id: 'pdh-e1',
        number: 1,
        title: 'Le Testament',
        synopsis: 'La famille Diop se réunit à Dakar après une annonce inattendue du patriarche, qui bouleverse l’équilibre établi.',
        duration: '52 min',
        durationMinutes: 52,
        durationSeconds: 3120,
        free: true,
        price: 0,
        image: ARTWORK.bloodAndGold,
        previewCue: 'Tu crois vraiment qu’on peut tout cacher à la famille encore longtemps ?',
      },
      {
        id: 'pdh-e2',
        number: 2,
        title: 'Rivalités',
        synopsis: 'La course à la succession commence, et les alliances se dessinent déjà dans l’ombre.',
        duration: '51 min',
        durationMinutes: 51,
        durationSeconds: 3060,
        free: true,
        price: 0,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Personne dans cette maison ne signe sans connaître le prix réel.',
      },
      {
        id: 'pdh-e3',
        number: 3,
        title: 'Secrets de famille',
        synopsis: 'Un secret longtemps enfoui refait surface et menace la réputation des Diop.',
        duration: '53 min',
        durationMinutes: 53,
        durationSeconds: 3180,
        free: false,
        price: 10,
        image: ARTWORK.midnightInDakar,
        previewCue: 'Le passé de Plateau n’a jamais vraiment quitté nos murs.',
      },
      {
        id: 'pdh-e4',
        number: 4,
        title: 'Le Choix',
        synopsis: 'Face aux révélations, chacun doit prendre position, au risque de briser définitivement la famille.',
        duration: '50 min',
        durationMinutes: 50,
        durationSeconds: 3000,
        free: false,
        price: 10,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Demain matin, le conseil saura qui porte le nom jusqu’au bout.',
      },
      {
        id: 'pdh-e5',
        number: 5,
        title: 'La Maison Debout',
        synopsis: 'L’assemblée extraordinaire scelle le sort du groupe Diop face aux créanciers.',
        duration: '56 min',
        durationMinutes: 56,
        durationSeconds: 3360,
        free: false,
        price: 10,
        image: ARTWORK.theLastVow,
        previewCue: 'On ne cède jamais ce que nos mères ont bâti.',
      },
    ],
  },
  {
    id: 'les-heritiers-de-dakar',
    title: 'Les Héritiers de Dakar',
    subtitle: 'SÉRIE SÉNÉGALAISE',
    genre: 'Drame familial',
    category: 'Drame',
    country: 'Sénégal',
    ageRating: '13+',
    seasonsCount: 1,
    synopsis:
      'À Dakar, la puissante famille Ndiaye voit son unité vaciller lorsque la succession du patriarche relance de vieilles rivalités et met à l’épreuve les liens du sang.',
    year: 2025,
    rating: '4,9',
    qualityBadge: 'HD',
    cast: ['Cheikh Ndiaye', 'Aïssatou Touré', 'Abdoulaye Diop', 'Ndèye Fatou Seck', 'Pape Sarr'],
    director: 'Amina Mbengue',
    image: ARTWORK.bloodAndGold,
    banner: ARTWORK.bloodAndGold,
    badge: 'Original',
    exclusive: true,
    trailerDuration: '1:55',
    trailerTagline: 'Entre héritage, pouvoir, amour et loyautés contrariées.',
    episodes: [
      {
        id: 'hdd-e1',
        number: 1,
        title: 'Le Testament',
        synopsis: 'La famille Ndiaye se réunit à Dakar après une annonce inattendue du patriarche.',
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
        synopsis: 'Chacun tente de rallier des soutiens, mais les premières trahisons ne tardent pas.',
        duration: '49 min',
        durationMinutes: 49,
        durationSeconds: 2940,
        free: true,
        price: 0,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Les promesses faites au dîner s’évaporent dès l’aube.',
      },
      {
        id: 'hdd-e3',
        number: 3,
        title: 'Le prix de la loyauté',
        synopsis: 'Entre loyauté familiale et ambitions personnelles, un choix difficile s’impose.',
        duration: '50 min',
        durationMinutes: 50,
        durationSeconds: 3000,
        free: false,
        price: 10,
        image: ARTWORK.midnightInDakar,
        previewCue: 'Tu crois vraiment qu’on peut tout cacher à la famille encore longtemps ?',
      },
      {
        id: 'hdd-e4',
        number: 4,
        title: 'Révélations',
        synopsis: 'Un secret longtemps enfoui refait surface et menace d’éclater la famille.',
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
    subtitle: 'SÉLECTION DE LA RÉDACTION',
    genre: 'Fresque · Drame',
    category: 'Drame',
    country: 'Sénégal',
    ageRating: '13+',
    seasonsCount: 1,
    synopsis:
      'Une fresque familiale ambitieuse entre tradition et modernité, au cÅ“ur du Sahel.',
    year: 2025,
    rating: '4,8',
    qualityBadge: 'HD',
    cast: ['Fatima Zahra', 'Lamine Cissé', 'Binta Diallo'],
    director: 'Rokhaya Niang',
    image: ARTWORK.dunesPromesses,
    banner: ARTWORK.dunesPromesses,
    badge: 'Nouveau',
    exclusive: true,
    trailerDuration: '1:36',
    trailerTagline: 'Au cÅ“ur du Sahel, nul n’oublie sa terre natale.',
    episodes: [
      {
        id: 'dep-e1',
        number: 1,
        title: 'Le vent du Nord',
        synopsis: 'Awa retrouve la concession de son enfance après six ans d’absence.',
        duration: '46 min',
        durationMinutes: 46,
        durationSeconds: 2760,
        free: true,
        price: 0,
        image: ARTWORK.dunesPromesses,
        previewCue: 'La terre rouge garde la mémoire de chaque promesse.',
      },
      {
        id: 'dep-e2',
        number: 2,
        title: 'L’oasis',
        synopsis: 'Un projet d’irrigation divise les anciens et la nouvelle génération.',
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
        synopsis: 'La sécheresse oblige les deux familles rivales à s’unir.',
        duration: '51 min',
        durationMinutes: 51,
        durationSeconds: 3060,
        free: false,
        price: 10,
        image: ARTWORK.dunesPromesses,
        previewCue: 'Quand la nuit tombe, l’horizon s’éclaire.',
      },
      {
        id: 'dep-e4',
        number: 4,
        title: 'Les pluies d’août',
        synopsis: 'Les premières pluies révèlent qui est resté fidèle à la terre.',
        duration: '53 min',
        durationMinutes: 53,
        durationSeconds: 3180,
        free: false,
        price: 10,
        image: ARTWORK.echoesOfGoree,
        previewCue: 'Tout recommence là où le baobab veille.',
      },
    ],
  },
  {
    id: 'la-maison-de-soie',
    title: 'La Maison de Soie',
    subtitle: 'JOTAAY ORIGINAL · SÉNÉGAL',
    genre: 'Drame · Haute couture',
    category: 'Drame',
    country: 'Sénégal',
    ageRating: '13+',
    seasonsCount: 2,
    synopsis:
      'Une styliste revient à Dakar réclamer la direction de la maison familiale et découvre un secret gardé sous clé depuis vingt ans.',
    year: 2026,
    rating: '4,9',
    qualityBadge: '4K HDR',
    cast: ['Mame Diarra Ndiaye', 'Ibrahima Gueye', 'Ndèye Fatou Sow'],
    director: 'Marième Sylla',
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
        title: 'L’atelier fermé',
        synopsis: 'Aminata rouvre la salle des archives après les funérailles de sa tante.',
        duration: '47 min',
        durationMinutes: 47,
        durationSeconds: 2820,
        free: true,
        price: 0,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Cette robe n’était pas destinée à la vente.',
      },
      {
        id: 'mds-e2',
        number: 2,
        title: 'Le fil d’or',
        synopsis: 'Un acheteur anonyme propose de racheter toutes les dettes de la maison.',
        duration: '45 min',
        durationMinutes: 45,
        durationSeconds: 2700,
        free: true,
        price: 0,
        image: ARTWORK.bloodAndGold,
        previewCue: 'Pourquoi tenir autant à un nom que vous ne portez pas ?',
      },
      {
        id: 'mds-e3',
        number: 3,
        title: 'Défilé sous tension',
        synopsis: 'À quelques heures de la présentation, la collection principale disparaît.',
        duration: '49 min',
        durationMinutes: 49,
        durationSeconds: 2940,
        free: false,
        price: 10,
        image: ARTWORK.theLastVow,
        previewCue: 'Le spectacle aura lieu quoi qu’il en coûte.',
      },
      {
        id: 'mds-e4',
        number: 4,
        title: 'La signature cachée',
        synopsis: 'Une lettre retrouvée dans la doublure change l’ordre des héritiers.',
        duration: '52 min',
        durationMinutes: 52,
        durationSeconds: 3120,
        free: false,
        price: 10,
        image: ARTWORK.midnightInDakar,
        previewCue: 'La vérité porte toujours la même marque.',
      },
    ],
  },
  {
    id: 'minuit-a-dakar',
    title: 'Minuit à Dakar',
    subtitle: 'POLAR NOCTURNE · SÉNÉGAL',
    genre: 'Thriller · Polar',
    category: 'Thriller',
    country: 'Sénégal',
    ageRating: '16+',
    seasonsCount: 1,
    synopsis:
      'Quand un armateur disparaît au large de la Corniche Ouest, une inspectrice obstinée remonte la piste jusqu’aux cercles les plus fermés du port.',
    year: 2025,
    rating: '4,8',
    qualityBadge: '4K HDR',
    cast: ['Oumar Seck', 'Khadija Sy', 'Moussa Kane'],
    director: 'Malick Touré',
    image: ARTWORK.midnightInDakar,
    banner: ARTWORK.midnightInDakar,
    badge: 'Nouveau',
    exclusive: true,
    trailerDuration: '1:40',
    trailerTagline: 'À Dakar, la nuit n’efface aucune trace.',
    episodes: [
      {
        id: 'mad-e1',
        number: 1,
        title: 'Quai numéro 4',
        synopsis: 'Un cargo vide accoste à l’aube sans son commandant.',
        duration: '48 min',
        durationMinutes: 48,
        durationSeconds: 2880,
        free: true,
        price: 0,
        image: ARTWORK.midnightInDakar,
        previewCue: 'Les caméras du port se sont éteintes à 02h14 précises.',
      },
      {
        id: 'mad-e2',
        number: 2,
        title: 'Le témoin de Ngor',
        synopsis: 'Un pêcheur accepte de parler contre protection.',
        duration: '46 min',
        durationMinutes: 46,
        durationSeconds: 2760,
        free: true,
        price: 0,
        image: ARTWORK.beforeTheTide,
        previewCue: 'J’ai vu deux voitures noires quitter la jetée.',
      },
      {
        id: 'mad-e3',
        number: 3,
        title: 'Faux manifestes',
        synopsis: 'L’enquête remonte vers une société écran du Plateau.',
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
        title: 'Dernière marée',
        synopsis: 'Confrontation décisive sur la route des Almadies.',
        duration: '54 min',
        durationMinutes: 54,
        durationSeconds: 3240,
        free: false,
        price: 10,
        image: ARTWORK.bloodAndGold,
        previewCue: 'Il est trop tard pour faire marche arrière.',
      },
    ],
  },
  {
    id: 'sang-de-freres',
    title: 'Sang de Frères',
    subtitle: 'THRILLER · BÉNIN',
    genre: 'Thriller · Action',
    category: 'Thriller',
    country: 'Bénin',
    ageRating: '16+',
    seasonsCount: 2,
    synopsis:
      'Au cÅ“ur d’un royaume familial du commerce à Dantokpa, une lutte de pouvoir sans merci menace les liens du sang.',
    year: 2025,
    rating: '4,9',
    qualityBadge: '4K HDR',
    cast: ['Koffi Mensah', 'Afiavi Hounkpati', 'Sèna Adjavon'],
    director: 'Gildas Dossou',
    image: ARTWORK.theLastVow,
    banner: ARTWORK.theLastVow,
    badge: 'Original',
    exclusive: true,
    trailerDuration: '1:42',
    trailerTagline: 'Deux frères, un empire, aucune pitié.',
    episodes: [
      {
        id: 'sdf-e1',
        number: 1,
        title: 'Le port de Cotonou',
        synopsis: 'Un conteneur manquant déclenche une enquête interne.',
        duration: '47 min',
        durationMinutes: 47,
        durationSeconds: 2820,
        free: true,
        price: 0,
        image: ARTWORK.theLastVow,
        previewCue: 'La pluie n’efface pas les traces.',
      },
      {
        id: 'sdf-e2',
        number: 2,
        title: 'Le conseil',
        synopsis: 'Le frère cadet remet en cause l’autorité du clan.',
        duration: '49 min',
        durationMinutes: 49,
        durationSeconds: 2940,
        free: true,
        price: 0,
        image: ARTWORK.bloodAndGold,
        previewCue: 'C’est moi qui tiens les comptes maintenant.',
      },
      {
        id: 'sdf-e3',
        number: 3,
        title: 'Les entrepôts de Dantokpa',
        synopsis: 'Une alliance secrète fait basculer les négociations.',
        duration: '51 min',
        durationMinutes: 51,
        durationSeconds: 3060,
        free: false,
        price: 10,
        image: ARTWORK.midnightInDakar,
        previewCue: 'Personne ne sort gagnant d’une guerre civile.',
      },
      {
        id: 'sdf-e4',
        number: 4,
        title: 'Le trône partagé',
        synopsis: 'Le face-à-face final entre les deux héritiers.',
        duration: '55 min',
        durationMinutes: 55,
        durationSeconds: 3300,
        free: false,
        price: 10,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Il ne restera qu’une seule signature.',
      },
    ],
  },
  {
    id: 'les-liens-de-dakar',
    title: 'Les Liens de Dakar',
    subtitle: 'SÉRIE DRAMATIQUE · SÉNÉGAL',
    genre: 'Drame · Romance',
    category: 'Romance',
    country: 'Sénégal',
    ageRating: '13+',
    seasonsCount: 1,
    synopsis:
      'Entre ambitions, secrets de famille et amours contrariés, quatre jeunes Dakarois tentent de tracer leur route dans la ville moderne.',
    year: 2025,
    rating: '4,8',
    qualityBadge: 'HD',
    cast: ['Mame Diarra Ndiaye', 'Ibrahima Gueye', 'Fatou Kiné'],
    director: 'Marième Sylla',
    image: ARTWORK.echoesOfGoree,
    banner: ARTWORK.echoesOfGoree,
    badge: 'Nouveau',
    trailerDuration: '1:32',
    trailerTagline: 'Entre ambitions et sentiments, nul n’échappe au passé.',
    episodes: [
      {
        id: 'lld-e1',
        number: 1,
        title: 'Nouveaux départs',
        synopsis: 'Première confrontation au cabinet d’architecture des Almadies.',
        duration: '42 min',
        durationMinutes: 42,
        durationSeconds: 2520,
        free: true,
        price: 0,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Certains regards ne s’oublient jamais.',
      },
      {
        id: 'lld-e2',
        number: 2,
        title: 'Vérités cachées',
        synopsis: 'Une photo ancienne révèle un lien inattendu entre les deux familles.',
        duration: '42 min',
        durationMinutes: 42,
        durationSeconds: 2520,
        free: false,
        price: 10,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Pourquoi personne ne m’a parlé de cette nuit-là ?',
      },
      {
        id: 'lld-e3',
        number: 3,
        title: 'À contre-courant',
        synopsis: 'Leur projet commun est menacé par un chantage discret.',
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
        previewCue: 'Cette fois, je choisis sans regarder en arrière.',
      },
    ],
  },
  {
    id: 'entre-deux-rives',
    title: 'Entre Deux Rives',
    subtitle: 'ROMANCE · CÃ”TE D’IVOIRE',
    genre: 'Romance',
    category: 'Romance',
    country: 'Côte d’Ivoire',
    ageRating: '13+',
    seasonsCount: 1,
    synopsis:
      'À Abidjan, deux cÅ“urs que tout oppose tentent de bâtir une histoire durable face aux pressions sociales.',
    year: 2025,
    rating: '4,7',
    qualityBadge: 'HD',
    cast: ['Coumba Ba', 'Moussa Kane', 'Aïcha Konaté'],
    director: 'Salimata Diallo',
    image: ARTWORK.beforeTheTide,
    banner: ARTWORK.beforeTheTide,
    trailerDuration: '1:28',
    trailerTagline: 'Deux cÅ“urs séparés par la lagune, unis par une promesse.',
    episodes: [
      {
        id: 'edr-e1',
        number: 1,
        title: 'Le pont de la lagune',
        synopsis: 'Rencontre imprévue sous une pluie d’orage au Plateau.',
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
        synopsis: 'Les deux familles se rencontrent pour la première fois.',
        duration: '43 min',
        durationMinutes: 43,
        durationSeconds: 2580,
        free: false,
        price: 10,
        image: ARTWORK.theLastVow,
        previewCue: 'Rien n’est écrit d’avance.',
      },
      {
        id: 'edr-e3',
        number: 3,
        title: 'Cocody la nuit',
        synopsis: 'Un départ à l’étranger remet tout en question.',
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
        synopsis: 'Le choix final entre carrière et attachement.',
        duration: '46 min',
        durationMinutes: 46,
        durationSeconds: 2760,
        free: false,
        price: 10,
        image: ARTWORK.velvetHorizon,
        previewCue: 'La lagune relie toujours ceux qui s’aiment.',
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
    author: 'Aïssatou Ndiaye',
    genre: 'Roman contemporain',
    category: 'Drame',
    totalChaptersLabel: 34,
    synopsis:
      'À Saint-Louis, entre les rives du fleuve et les échos d’un passé colonial, Aminata retrouve une série de lettres qui bouleversent tout ce qu’elle croyait savoir sur sa famille. D’une génération à l’autre, ces mots esquissent l’histoire de femmes libres, de choix courageux et d’un amour que le temps n’a pas effacé.',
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
        'La porte céda dans un soupir, et une bouffée d’air frais, imprégnée d’une légère odeur de linge ancien, s’échappa dans le couloir.',
        [
          'La porte céda dans un soupir, et une bouffée d’air frais, imprégnée d’une légère odeur de linge ancien, s’échappa dans le couloir. Aminata resta un instant sur le seuil. La chambre bleue portait bien son nom : les murs, d’un bleu sourd et profond, semblaient retenir la lumière au lieu de la répandre, comme s’ils conservaient les secrets de ceux qui y avaient vécu avant elle.',
          'Près de la fenêtre, un bureau en bois sombre était couvert de carnets, soigneusement empilés. Elle s’en approcha, hésitante, puis en ouvrit un. Une écriture fine et régulière courait sur la page, datée de plus de vingt ans. À mesure qu’elle lisait, une évidence troublante s’imposa : cette maison n’était pas seulement un refuge, mais le cÅ“ur d’une histoire bien plus vaste, dont elle n’avait entrevu jusqu’ici que la surface.',
          'Dehors, le vent se leva, faisant bruisser les feuilles des filaos le long du quai. Aminata referma le carnet avec précaution. Elle savait qu’en poursuivant sa lecture, elle franchirait un point de non-retour. Pourtant, au lieu de reculer, elle se sentit étrangement apaisée, comme si, enfin, les pièces éparses de son propre passé étaient sur le point de s’assembler.'
        ]
      ),
      makeChapter(
        'les-lettres-de-saint-louis',
        2,
        'Une boîte de lettres oubliée',
        'Sous le plancher de la galerie nord dormait un coffret fermé par un ruban doré décoloré par le sel du fleuve.',
        [
          'Sous le plancher de la galerie nord dormait un coffret fermé par un ruban doré décoloré par le sel du fleuve. Chaque enveloppe portait la date exacte de l’hivernage 1968 et le timbre de Dakar-Plateau.',
          'Aminata posa les feuillets sur la table de cèdre. À travers ces lignes écrites à l’encre violette surgissait la voix jeune de sa grand-mère, bien plus audacieuse que la femme silencieuse qu’elle avait connue.',
          '« Si un jour quelqu’un retrouve ces pages, écrivait-elle, sachez que je n’ai jamais regretté d’avoir choisi ma liberté avant le nom que l’on voulait m’imposer. »'
        ]
      ),
      makeChapter(
        'les-lettres-de-saint-louis',
        3,
        'Le nom de ma grand-mère',
        'Une signature au bas du quatrième feuillet révélait un nom que personne dans la famille n’avait jamais prononcé.',
        [
          'Au bas de la quatrième page figurait un nom rayé puis réécrit deux fois. La main qui l’avait tracé hésitait entre le devoir et la liberté.',
          'Dehors, les pirogues glissaient sur le bras du fleuve Sénégal sous une lumière dorée. Aminata nota le nom sur un papier libre et décida d’aller interroger le vieil archiviste de l’île dès le matin.'
        ]
      ),
      makeChapter(
        'les-lettres-de-saint-louis',
        4,
        'Saint-Louis, toujours',
        'Le pont Faidherbe vibrait sous les pas du matin tandis que le passé rejoignait enfin le présent.',
        [
          'Le pont Faidherbe vibrait sous les pas du matin. Aminata comprit que certaines lettres ne sont jamais destinées à être brûlées : elles attendent simplement le bon lecteur.',
          'Dans l’ancien immeuble face au fleuve, un vieux registre confirma l’existence d’une seconde branche de la famille restée discrète pendant quarante ans.'
        ],
        false
      ),
      makeChapter(
        'les-lettres-de-saint-louis',
        5,
        'Les silences de la maison',
        'Dans l’ancien salon donnant sur la langue de Barbarie, chaque mur gardait l’écho d’un adieu.',
        [
          'La brume montait de l’océan, effaçant la frontière entre les quais et le ciel. Sur la table, la dernière lettre restait ouverte.',
          'Ce soir-là, pour la première fois, la maison ne semblait plus vide.'
        ],
        false
      ),
    ],
  },
  {
    id: 'carnets-de-lagos',
    title: 'Carnets de Lagos',
    author: 'Fatou Cissé',
    genre: 'Chronique · Feuilleton',
    category: 'Romance',
    totalChaptersLabel: 25,
    synopsis:
      'Journal d’une styliste dakaroise partie lancer sa première collection entre Victoria Island et le Plateau, entre rivalités créatives et amour inattendu.',
    rating: '4,8',
    reads: '112 k',
    cover: ARTWORK.story1,
    banner: ARTWORK.houseOfSilk,
    accent: '#d4af37',
    badge: 'Feuilleton',
    chapters: [
      makeChapter('carnets-de-lagos', 1, 'Arrivée sur l’île', 'Première nuit face à la lagune éclairée.', [
        'Lagos ne dort jamais, et mes carnets non plus. Depuis la terrasse du quatrième étage, les lumières de Victoria Island dessinent un ruban d’or sur l’eau sombre.',
        'Demain à neuf heures, je présente mes croquis devant la maison de couture la plus exigeante de la côte.'
      ]),
      makeChapter('carnets-de-lagos', 2, 'Atelier 14', 'Des tissus indigo arrivent par bateau de Saint-Louis.', [
        'Chaque motif raconte une traversée. Lorsque Tunde a posé la main sur la soie teinte à la main, le silence s’est fait dans toute la pièce.',
        'Il n’a prononcé qu’une phrase : « Vous ne venez pas vendre des vêtements, vous venez raconter une lignée. »'
      ]),
      makeChapter('carnets-de-lagos', 3, 'Le défilé', 'Dix minutes avant l’ouverture des portes.', [
        'Sous les projecteurs, le trac laisse place à la grâce. Les mannequins s’avancent lentement au rythme des cordes.'
      ]),
      makeChapter('carnets-de-lagos', 4, 'Minuit à Ikoyi', 'Une proposition inattendue change l’avenir de la maison.', [
        'Signer pour trois ans à Lagos ou rentrer à Dakar reprendre l’atelier familial : le choix doit être fait avant lundi.'
      ], false),
      makeChapter('carnets-de-lagos', 5, 'La dernière page du carnet', 'Un billet d’avion ouvert sur le bureau.', [
        'Certaines villes vous retiennent par ce que vous y devenez.'
      ], false),
    ],
  },
  {
    id: 'saison-a-abidjan',
    title: 'Saison à Abidjan',
    author: 'Moustapha Diop',
    genre: 'Drame · Contemporain',
    category: 'Drame',
    totalChaptersLabel: 18,
    synopsis:
      'Entre Cocody et le Plateau, un jeune architecte découvre que son premier grand chantier cache une bataille d’influence impliquant sa propre famille.',
    rating: '4,7',
    reads: '89 k',
    cover: ARTWORK.story2,
    banner: ARTWORK.plateauPact,
    accent: '#d4af37',
    badge: 'Nouveau',
    chapters: [
      makeChapter('saison-a-abidjan', 1, 'Les tours de verre', 'Le soleil reflété sur la lagune Ébrié.', [
        'Chaque plan dessiné porte un compromis invisible. À vingt-neuf ans, Ibrahim pensait bâtir un centre culturel ; il ignorait qu’on l’utilisait pour effacer l’histoire d’un quartier entier.'
      ]),
      makeChapter('saison-a-abidjan', 2, 'Le dossier manquant', 'Une signature manque sur l’acte foncier.', [
        'La nuit tombe sur Cocody. Dans les archives du cabinet, la page trois du contrat a été remplacée.'
      ]),
      makeChapter('saison-a-abidjan', 3, 'Sous l’orage', 'Révélations au huitième étage.', [
        'Rien n’est laissé au hasard dans cette ville qui pousse plus vite que la mémoire.'
      ]),
      makeChapter('saison-a-abidjan', 4, 'La ligne d’horizon', 'Choisir entre le silence et l’intégrité.', [
        'Il posa les plans sur la table du conseil, face à son mentor.'
      ], false),
    ],
  },
  {
    id: 'un-ete-a-lome',
    title: 'Un été à Lomé',
    author: 'Khadija Sy',
    genre: 'Romance · Littéraire',
    category: 'Romance',
    totalChaptersLabel: 20,
    synopsis:
      'Un été le long du boulevard de la Marina où deux anciens amis de faculté se retrouvent dix ans plus tard, avec tout ce qu’ils ne se sont jamais dit.',
    rating: '4,8',
    reads: '94 k',
    cover: ARTWORK.story4,
    banner: ARTWORK.beforeTheTide,
    accent: '#d4af37',
    badge: 'Feuilleton',
    chapters: [
      makeChapter('un-ete-a-lome', 1, 'Le boulevard du littoral', 'La brise salée ramène les souvenirs d’été.', [
        'Dix ans passent vite sur le sable chaud. Quand Sénam l’a aperçu devant l’ancien hôtel du bord de mer, elle a su que son séjour durerait plus longtemps que prévu.'
      ]),
      makeChapter('un-ete-a-lome', 2, 'Le vieux cinéma', 'Une projection en plein air ravive les promesses.', [
        'Les lumières s’éteignent et les deux mains se frôlent comme à vingt ans.'
      ]),
      makeChapter('un-ete-a-lome', 3, 'Les heures calmes', 'Un café pris au lever du soleil.', [
        'Ils avaient passé une décennie à parler d’autres choses pour éviter l’essentiel.'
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
    genre: 'Drame · Roman compagnon',
    category: 'Drame',
    totalChaptersLabel: 22,
    synopsis:
      'L’histoire parallèle de La Maison de Soie : les vingt années qui ont précédé le retour d’Aminata, racontées par celle qui tenait les registres.',
    rating: '4,9',
    reads: '104 k',
    cover: ARTWORK.story5,
    banner: ARTWORK.bloodAndGold,
    accent: '#d4af37',
    badge: 'Original',
    exclusive: true,
    dramaId: 'la-maison-de-soie',
    chapters: [
      makeChapter('le-serment-du-plateau', 1, 'L’hiver 2004', 'Avant les lumières des Almadies, tout a commencé rue Carnot.', [
        'Nous n’avions que trois machines à coudre et la certitude qu’aucune autre maison à Dakar ne travaillerait le basin comme nous.'
      ]),
      makeChapter('le-serment-du-plateau', 2, 'La clause secrète', 'Une signature apposée tard dans la nuit.', [
        'Ce soir-là, pour sauver l’atelier, nous avons promis de ne jamais révéler le nom du premier commanditaire.'
      ]),
      makeChapter('le-serment-du-plateau', 3, 'L’envoi vers Paris', 'Une caisse scellée quitte le port.', [
        'Dix ans plus tard, la même étoffe réapparaît sous un autre nom.'
      ]),
      makeChapter('le-serment-du-plateau', 4, 'Le retour de la nièce', 'Les clés changent de main.', [
        'Aminata ouvrait enfin la porte que j’avais gardée fermée.'
      ], false),
    ],
  },
  {
    id: 'les-nuits-de-goree',
    title: 'Les Nuits de Gorée',
    author: 'Mariama Bâ-Sall',
    genre: 'Historique · Romance',
    category: 'Romance',
    totalChaptersLabel: 16,
    synopsis:
      'Sur l’île face à Dakar, une restauratrice d’archives musicales retrouve la trace d’une correspondance perdue des années 1970.',
    rating: '4,8',
    reads: '76 k',
    cover: ARTWORK.story6,
    banner: ARTWORK.echoesOfGoree,
    accent: '#d4af37',
    badge: 'Nouveau',
    chapters: [
      makeChapter('les-nuits-de-goree', 1, 'La dernière chaloupe', 'Le soleil s’effondre derrière le cap Manuel.', [
        'Sur le quai, les voix baissent dès que le dernier bateau s’éloigne vers Dakar. C’est l’heure où l’île appartient à ses habitants et à ses vieux disques de vinyle.'
      ]),
      makeChapter('les-nuits-de-goree', 2, 'La bande magnétique', 'Une voix enregistrée en 1974.', [
        'Entre deux grésillements surgit une mélodie inachevée et une dédicace murmurée.'
      ]),
      makeChapter('les-nuits-de-goree', 3, 'La maison rose', 'Sous la véranda, les fenêtres donnent sur le large.', [
        'Chaque note manquante rapprochait Awa de celui qui avait quitté l’île.'
      ]),
      makeChapter('les-nuits-de-goree', 4, 'L’accord final', 'La restitution devant les habitants de l’île.', [
        'La musique retrouve enfin son nom.'
      ], false),
    ],
  },
]

export const storyCategories = ['Tout', 'Drame', 'Romance']

const coinPacksBase: CoinPack[] = [
  { id: 'pack-starter', coins: 20, price: 500, label: 'Découverte' },
  { id: 'pack-popular', coins: 50, bonus: '+10 offerts', price: 1000, label: 'Populaire', popular: true },
  { id: 'pack-cinema', coins: 120, bonus: '+25 offerts', price: 2000, label: 'Cinéphile' },
  { id: 'pack-patron', coins: 350, bonus: '+80 offerts', price: 5000, label: 'Mécène JOTAAY' },
]

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'monthly',
    name: 'Accès mensuel',
    price: 3000,
    period: 'mois',
    badge: 'RECOMMANDÉ',
    perks: [
      'Accès illimité à toutes les séries vidéo et fictions écrites pendant 1 mois',
      'De nouveaux épisodes et chapitres chaque semaine',
      'Streaming HD et liseuse papier ivoire sur tous vos appareils',
      'Paiement instantané via Wave ou Orange Money',
    ],
  },
  {
    id: 'annual',
    name: 'Accès annuel',
    price: 28000,
    period: 'an',
    savings: '−22 %',
    perks: [
      '12 mois d’accès illimité à tout le catalogue vidéo & écriture',
      '50 crédits offerts sur votre portefeuille',
      'Accès prioritaire aux avant-premières JOTAAY',
    ],
  },
]

export const videoQualities: VideoQuality[] = ['Auto (1080p)', '1080p HD', '720p', '480p']

export const coinPacks = coinPacksBase

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(path)
  if (!res.ok) throw new Error(`API ${res.status} sur ${path}`)
  return (await res.json()) as T
}

export async function loadCatalog() {
  // Connecte le front au backend Jotaay (API v1). Fallback sur les données locales si backend indisponible.
  try {
    const [dramaList, storyList, packs, plans] = await Promise.all([
      getJson<{ items: Drama[] }>('/api/v1/dramas?limit=50'),
      getJson<{ items: Story[] }>('/api/v1/stories?limit=50'),
      getJson<CoinPack[]>('/api/v1/monetization/coin-packs').catch(() => null),
      getJson<SubscriptionPlan[]>('/api/v1/monetization/plans').catch(() => null),
    ])

    const dramaDetails = await Promise.all(
      (dramaList.items || []).map((d) => getJson<Drama>(`/api/v1/dramas/${d.id}`).catch(() => null))
    )
    const storyDetails = await Promise.all(
      (storyList.items || []).map((s) => getJson<Story>(`/api/v1/stories/${s.id}`).catch(() => null))
    )

    const nextDramas = dramaDetails.filter(Boolean) as Drama[]
    const nextStories = storyDetails.filter(Boolean) as Story[]

    if (nextDramas.length) {
      dramas.splice(0, dramas.length, ...nextDramas)
    }
    if (nextStories.length) {
      stories.splice(0, stories.length, ...nextStories)
    }
    if (packs && packs.length) {
      coinPacks.splice(0, coinPacks.length, ...packs)
    }
    if (plans && plans.length) {
      subscriptionPlans.splice(0, subscriptionPlans.length, ...plans)
    }

    const cats = ['Tout', ...Array.from(new Set(nextDramas.map((d) => d.category)))]
    const storyCats = ['Tout', ...Array.from(new Set(nextStories.map((s) => s.category)))]
    if (cats.length > 1) { dramaCategories.splice(0, dramaCategories.length, ...cats) }
    if (storyCats.length > 1) { storyCategories.splice(0, storyCategories.length, ...storyCats) }

    return { dramas, stories, coinPacks }
  } catch (error) {
    console.warn('Catalogue API indisponible, utilisation des données locales.', error)
    return { dramas, stories, coinPacks: coinPacksBase }
  }
}

