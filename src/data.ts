export type VideoQuality = 'Auto (1080p)' | '1080p HD' | '720p' | '480p'

export type Episode = {
  id: string
  number: number
  title: string
  synopsis: string
  duration: string
  durationSeconds: number
  free: boolean
  price: number
  image: string
  previewCue: string
}

export type Drama = {
  id: string
  title: string
  titleAccent?: string
  subtitle: string
  genre: string
  category: string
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
  synopsis: string
  rating: string
  reads: string
  likes: string
  cover: string
  banner: string
  accent: string
  badge?: 'Original' | 'Nouveau' | 'Tendance'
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
}

export const dramas: Drama[] = [
  {
    id: 'house-of-silk',
    title: 'La Maison de',
    titleAccent: 'Soie',
    subtitle: 'AUREA ORIGINAL',
    genre: 'Drame familial',
    category: 'Drame',
    synopsis:
      'Une fille revient à Dakar réclamer son héritage et découvre le seul secret que sa famille paierait n’importe quel prix pour taire.',
    year: 2026,
    rating: '4,9',
    qualityBadge: 'HD',
    cast: ['Mame Diarra Ndiaye', 'Ibrahima Gueye', 'Ndeye Fatou Sow'],
    director: 'Cheikh Omar Diallo',
    image: ARTWORK.houseOfSilk,
    banner: ARTWORK.houseOfSilk,
    badge: 'Original',
    exclusive: true,
    trailerDuration: '1:42',
    trailerTagline: 'Chaque fortune aux Almadies a un prix silencieux.',
    companionStoryId: 'the-silk-heirloom',
    episodes: [
      {
        id: 'hos-e1',
        number: 1,
        title: 'Le testament des Almadies',
        synopsis:
          'Dix ans après avoir quitté Dakar, Maya franchit à nouveau les portes de la villa familiale le soir de l’ouverture du testament.',
        duration: '18:20',
        durationSeconds: 1100,
        free: true,
        price: 0,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Villa Almadies · 21h40 — Le lustre vacille au moment où le notaire brise le sceau.',
      },
      {
        id: 'hos-e2',
        number: 2,
        title: 'Soie & Cendres',
        synopsis:
          'Lors d’une réception privée, Maya apprend que la maison de couture de son père sert de garantie à une dette occulte.',
        duration: '21:15',
        durationSeconds: 1275,
        free: true,
        price: 0,
        image: ARTWORK.theLastVow,
        previewCue: 'Grand Salon · Minuit — Deux murmures derrière les rideaux de velours changent la donne.',
      },
      {
        id: 'hos-e3',
        number: 3,
        title: 'Ce que Mère cachait',
        synopsis:
          'Maya force l’atelier secret de sa mère et met au jour un grand livre signé d’un nom que nul n’ose prononcer.',
        duration: '24:05',
        durationSeconds: 1445,
        free: false,
        price: 15,
        image: ARTWORK.bloodAndGold,
        previewCue: 'Atelier privé · Aube — Une signature à l’encre d’or révèle une trahison vieille de trente ans.',
      },
      {
        id: 'hos-e4',
        number: 4,
        title: 'Le Grand Livre d’Or',
        synopsis:
          'Face au conseil de famille et à son propre frère, Maya doit choisir entre brûler l’empire ou en prendre la tête.',
        duration: '27:40',
        durationSeconds: 1660,
        free: false,
        price: 20,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Corniche Ouest · Final de saison — Une seule signature décide de l’avenir de la maison.',
      },
    ],
  },
  {
    id: 'blood-and-gold',
    title: 'Sang & Or',
    subtitle: 'AUREA ORIGINAL',
    genre: 'Dynastie · Thriller',
    category: 'Thriller',
    synopsis:
      'Alors que la plus ancienne dynastie marchande du pays prépare sa succession, un héritier oublié resurgit avec une preuve explosive.',
    year: 2026,
    rating: '4,9',
    qualityBadge: '4K HDR',
    cast: ['Oumar Seck', 'Adja Fatou Fall', 'Moussa Kane'],
    director: 'Amina Mbengue',
    image: ARTWORK.bloodAndGold,
    banner: ARTWORK.bloodAndGold,
    badge: 'Original',
    exclusive: true,
    trailerDuration: '1:55',
    trailerTagline: 'La loyauté s’hérite. Le pouvoir se prend.',
    episodes: [
      {
        id: 'bag-e1',
        number: 1,
        title: 'Le serment du patriarche',
        synopsis: 'El Hadji Mansour convoque ses trois fils avant la tenue du conseil familial.',
        duration: '22:10',
        durationSeconds: 1330,
        free: true,
        price: 0,
        image: ARTWORK.bloodAndGold,
        previewCue: 'Cour de Saint-Louis — La bague du patriarche change de main sous les regards tendus.',
      },
      {
        id: 'bag-e2',
        number: 2,
        title: 'L’or du fleuve',
        synopsis: 'Une cargaison non déclarée déclenche un audit qui remonte jusqu’au palais.',
        duration: '19:45',
        durationSeconds: 1185,
        free: true,
        price: 0,
        image: ARTWORK.echoesOfGoree,
        previewCue: 'Port de Dakar · 04h15 — Les scellés douaniers sautent avant le lever du jour.',
      },
      {
        id: 'bag-e3',
        number: 3,
        title: 'Le second héritier',
        synopsis: 'Un dossier confidentiel arrive en plein banquet et dresse les frères les uns contre les autres.',
        duration: '23:30',
        durationSeconds: 1410,
        free: false,
        price: 15,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Salle de banquet — Un toast interrompu par un invité que personne n’attendait.',
      },
      {
        id: 'bag-e4',
        number: 4,
        title: 'Couronne de poussière',
        synopsis: 'Cerné de toutes parts, Mansour abat sa dernière carte.',
        duration: '26:00',
        durationSeconds: 1560,
        free: false,
        price: 20,
        image: ARTWORK.bloodAndGold,
        previewCue: 'Le coffre — Une seule clé ouvre la chambre intérieure.',
      },
    ],
  },
  {
    id: 'before-the-tide',
    title: 'Avant la Marée',
    subtitle: 'NOUVELLE SÉRIE',
    genre: 'Romance · Drame',
    category: 'Romance',
    synopsis:
      'Sur les falaises de Ngor, un architecte marin et une violoniste ont sept jours avant le vol qui doit les séparer pour toujours.',
    year: 2026,
    rating: '4,8',
    qualityBadge: 'HD',
    cast: ['Fatima Zahra', 'Lamine Cissé', 'Coumba Ba'],
    director: 'Rokhaya Niang',
    image: ARTWORK.beforeTheTide,
    banner: ARTWORK.beforeTheTide,
    badge: 'Nouveau',
    exclusive: false,
    trailerDuration: '1:28',
    trailerTagline: 'Certaines promesses ne s’écrivent qu’à marée haute.',
    companionStoryId: 'under-the-dakar-sun',
    episodes: [
      {
        id: 'btt-e1',
        number: 1,
        title: 'Ngor à l’heure dorée',
        synopsis: 'Une traversée manquée oblige deux inconnus à partager la dernière pirogue du soir.',
        duration: '16:40',
        durationSeconds: 1000,
        free: true,
        price: 0,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Île de Ngor — Le soleil couchant embrase l’Atlantique.',
      },
      {
        id: 'btt-e2',
        number: 2,
        title: 'Sel & Cordes',
        synopsis: 'Une répétition improvisée au phare des Mamelles fait naître un lien indéniable.',
        duration: '18:10',
        durationSeconds: 1090,
        free: true,
        price: 0,
        image: ARTWORK.velvetHorizon,
        previewCue: 'Phare des Mamelles — Une mélodie solitaire résonne au-dessus des vagues.',
      },
      {
        id: 'btt-e3',
        number: 3,
        title: 'Le billet pour Lyon',
        synopsis: 'Leurs ambitions s’entrechoquent quand la lettre du conservatoire arrive plus tôt que prévu.',
        duration: '20:05',
        durationSeconds: 1205,
        free: false,
        price: 15,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Café du Plateau — Deux expressos intacts dans le silence du matin.',
      },
      {
        id: 'btt-e4',
        number: 4,
        title: 'Marée basse',
        synopsis: 'À l’aéroport Blaise Diagne, l’heure du choix ultime a sonné.',
        duration: '22:50',
        durationSeconds: 1370,
        free: false,
        price: 15,
        image: ARTWORK.echoesOfGoree,
        previewCue: 'Porte d’embarquement — Le dernier appel résonne derrière ses pas.',
      },
    ],
  },
  {
    id: 'midnight-in-dakar',
    title: 'Minuit à Dakar',
    subtitle: 'AUREA ORIGINAL',
    genre: 'Polar · Mystère',
    category: 'Mystère',
    synopsis:
      'Lorsqu’un juge influent disparaît sur la Corniche sous la pluie, l’inspectrice Nafi Sarr remonte une conspiration enfouie depuis 2004.',
    year: 2026,
    rating: '4,9',
    qualityBadge: '4K HDR',
    cast: ['Awa Sène', 'Babacar Ndiaye', 'Samba Diop'],
    director: 'Malick Touré',
    image: ARTWORK.midnightInDakar,
    banner: ARTWORK.midnightInDakar,
    badge: 'Original',
    exclusive: true,
    trailerDuration: '1:48',
    trailerTagline: 'La pluie lave les rues. Jamais la vérité.',
    companionStoryId: 'letters-from-plateau',
    episodes: [
      {
        id: 'mid-e1',
        number: 1,
        title: 'Corniche Ouest, 00h14',
        synopsis: 'Une berline abandonnée moteur tournant plonge l’inspectrice Sarr au cœur de l’orage.',
        duration: '20:30',
        durationSeconds: 1230,
        free: true,
        price: 0,
        image: ARTWORK.midnightInDakar,
        previewCue: 'Corniche Ouest — Les gyrophares bleus percent l’averse atlantique.',
      },
      {
        id: 'mid-e2',
        number: 2,
        title: 'Le carnet noir',
        synopsis: 'Des images de vidéosurveillance au Plateau révèlent une silhouette inconnue du commissariat.',
        duration: '22:15',
        durationSeconds: 1335,
        free: true,
        price: 0,
        image: ARTWORK.plateauPact,
        previewCue: 'Archives — La bande s’arrête nette à 01:18.',
      },
      {
        id: 'mid-e3',
        number: 3,
        title: 'Le quai de Rufisque',
        synopsis: 'Un témoin clé accepte un rendez-vous à minuit, mais tout le quartier plonge dans le noir.',
        duration: '23:45',
        durationSeconds: 1425,
        free: false,
        price: 15,
        image: ARTWORK.midnightInDakar,
        previewCue: 'Quai de Rufisque — Des pas précipités derrière les entrepôts.',
      },
      {
        id: 'mid-e4',
        number: 4,
        title: 'Avant l’aube',
        synopsis: 'Nafi accule l’architecte du complot dans le palais de justice désert.',
        duration: '25:10',
        durationSeconds: 1510,
        free: false,
        price: 20,
        image: ARTWORK.theLastVow,
        previewCue: 'Salle des pas perdus — Une confession avant le journal de 6 heures.',
      },
    ],
  },
  {
    id: 'the-last-vow',
    title: 'Le Dernier Serment',
    subtitle: 'NOUVELLE SÉRIE',
    genre: 'Thriller psychologique',
    category: 'Thriller',
    synopsis:
      'Quelques minutes avant de remonter l’allée du plus grand mariage de Dakar, Khady reçoit un message vocal qui fait voler sa vie en éclats.',
    year: 2026,
    rating: '4,8',
    qualityBadge: 'HD',
    cast: ['Khady Diagne', 'Pape Moussa', 'Binta Gueye'],
    director: 'Marième Sylla',
    image: ARTWORK.theLastVow,
    banner: ARTWORK.theLastVow,
    badge: 'Nouveau',
    exclusive: false,
    trailerDuration: '1:35',
    trailerTagline: 'Dire « Oui » — ou sauver sa peau.',
    episodes: [
      {
        id: 'tlv-e1',
        number: 1,
        title: 'Dentelle d’ivoire',
        synopsis: 'Trois cents invités attendent dans la nef quand le téléphone de Khady s’illumine.',
        duration: '17:50',
        durationSeconds: 1070,
        free: true,
        price: 0,
        image: ARTWORK.theLastVow,
        previewCue: 'Loge de la mariée — Une main tremblante hésite sur le fichier audio.',
      },
      {
        id: 'tlv-e2',
        number: 2,
        title: 'L’alibi du témoin',
        synopsis: 'Tout en souriant à la réception, Khady remonte la piste du compte offshore.',
        duration: '19:20',
        durationSeconds: 1160,
        free: true,
        price: 0,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Terrasse — Chaque toast dissimule un interrogatoire.',
      },
      {
        id: 'tlv-e3',
        number: 3,
        title: 'Chambre 408',
        synopsis: 'Un passeport disparu dans la suite nuptiale force les deux familles à une trêve tendue.',
        duration: '21:40',
        durationSeconds: 1300,
        free: false,
        price: 15,
        image: ARTWORK.midnightInDakar,
        previewCue: 'Hôtel Radisson — Les journaux d’accès ne mentent jamais.',
      },
      {
        id: 'tlv-e4',
        number: 4,
        title: 'À l’autel',
        synopsis: 'Khady saisit le micro devant toute l’élite dakaroise et réécrit la fin.',
        duration: '24:00',
        durationSeconds: 1440,
        free: false,
        price: 20,
        image: ARTWORK.theLastVow,
        previewCue: 'Grande salle — Silence glacial sous les projecteurs.',
      },
    ],
  },
  {
    id: 'echoes-of-goree',
    title: 'Les Échos de Gorée',
    subtitle: 'AUREA ORIGINAL',
    genre: 'Drame historique',
    category: 'Drame',
    synopsis:
      'Sur trois générations à Gorée, une famille d’archivistes veille sur des lettres reliant deux rives de l’Atlantique.',
    year: 2025,
    rating: '4,7',
    qualityBadge: 'HD',
    cast: ['Djibril Mbaye', 'Aïcha Konaté', 'Sidy Ndiaye'],
    director: 'Ousmane Sembène Jr.',
    image: ARTWORK.echoesOfGoree,
    banner: ARTWORK.echoesOfGoree,
    badge: 'Original',
    exclusive: true,
    trailerDuration: '1:50',
    trailerTagline: 'Chaque mur de l’île se souvient.',
    episodes: [
      {
        id: 'eog-e1',
        number: 1,
        title: 'Le mur de mer',
        synopsis: 'Une tempête met au jour un coffret de laiton enfoui sous les archives familiales.',
        duration: '20:10',
        durationSeconds: 1210,
        free: true,
        price: 0,
        image: ARTWORK.echoesOfGoree,
        previewCue: 'Port de Gorée — Brume matinale sur les façades ocre.',
      },
      {
        id: 'eog-e2',
        number: 2,
        title: '1962',
        synopsis: 'Les lettres retracent une correspondance secrète entre un poète et un capitaine.',
        duration: '21:40',
        durationSeconds: 1300,
        free: true,
        price: 0,
        image: ARTWORK.bloodAndGold,
        previewCue: 'Vieilles archives — Une encre pâlie par soixante étés.',
      },
      {
        id: 'eog-e3',
        number: 3,
        title: 'La traversée retour',
        synopsis: 'Une descendante venue de Lisbonne réclame la dernière page manquante.',
        duration: '22:00',
        durationSeconds: 1320,
        free: false,
        price: 15,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Embarcadère — Deux mondes se croisent en plein midi.',
      },
    ],
  },
  {
    id: 'the-plateau-pact',
    title: 'Le Pacte du Plateau',
    subtitle: 'SÉRIE',
    genre: 'Mystère · Finance',
    category: 'Mystère',
    synopsis:
      'Au cœur du quartier des affaires, une jeune analyste découvre que la fusion énergétique qu’elle porte couvre un réseau opaque.',
    year: 2025,
    rating: '4,8',
    qualityBadge: 'HD',
    cast: ['Khadija Sy', 'Moustapha Diop', 'Youssouf Faye'],
    director: 'Idrissa Wade',
    image: ARTWORK.plateauPact,
    banner: ARTWORK.plateauPact,
    exclusive: false,
    trailerDuration: '1:30',
    trailerTagline: 'Fiez-vous aux chiffres. Jamais aux fondateurs.',
    episodes: [
      {
        id: 'tpp-e1',
        number: 1,
        title: 'Term Sheet',
        synopsis: 'Un audit nocturne révèle un virement anormal transitant par Banjul.',
        duration: '19:00',
        durationSeconds: 1140,
        free: true,
        price: 0,
        image: ARTWORK.plateauPact,
        previewCue: '18e étage — Les lumières de la ville scintillent derrière le verre.',
      },
      {
        id: 'tpp-e2',
        number: 2,
        title: 'Portes closes',
        synopsis: 'Son mentor lui propose une promotion à condition de signer sans lire l’annexe C.',
        duration: '20:45',
        durationSeconds: 1245,
        free: true,
        price: 0,
        image: ARTWORK.midnightInDakar,
        previewCue: 'Salle du conseil — Un stylo d’or posé sur le contrat.',
      },
      {
        id: 'tpp-e3',
        number: 3,
        title: 'Lanceuse d’alerte',
        synopsis: 'Son badge révoqué, elle n’a que quatre-vingt-dix secondes pour copier les serveurs.',
        duration: '22:15',
        durationSeconds: 1335,
        free: false,
        price: 15,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Salle des serveurs — Le compte à rebours est lancé.',
      },
    ],
  },
  {
    id: 'velvet-horizon',
    title: 'Horizon de Velours',
    subtitle: 'SÉRIE',
    genre: 'Romance · Musique',
    category: 'Romance',
    synopsis:
      'Un producteur prometteur et une virtuose de la kora s’affrontent puis s’accordent le temps d’une résidence sur la Petite-Côte.',
    year: 2025,
    rating: '4,7',
    qualityBadge: 'HD',
    cast: ['Seynabou Thiam', 'Doudou Ndiaye', 'Amina Gueye'],
    director: 'Salimata Diallo',
    image: ARTWORK.velvetHorizon,
    banner: ARTWORK.velvetHorizon,
    exclusive: false,
    trailerDuration: '1:25',
    trailerTagline: 'Deux rythmes. Une saison inoubliable.',
    episodes: [
      {
        id: 'vh-e1',
        number: 1,
        title: 'Sessions de Saly',
        synopsis: 'Une coupure de courant provoque une séance acoustique à la bougie.',
        duration: '17:15',
        durationSeconds: 1035,
        free: true,
        price: 0,
        image: ARTWORK.velvetHorizon,
        previewCue: 'Studio de plage — Vingt et une cordes rencontrent une boîte à rythmes.',
      },
      {
        id: 'vh-e2',
        number: 2,
        title: 'Vinyle d’or',
        synopsis: 'Un directeur artistique menace de couper les budgets s’ils ne cèdent pas au commercial.',
        duration: '18:50',
        durationSeconds: 1130,
        free: true,
        price: 0,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Cabine de mixage — Casques posés, les voix montent.',
      },
      {
        id: 'vh-e3',
        number: 3,
        title: 'Rappel',
        synopsis: 'Leur premier concert au Grand Théâtre attire un public inattendu.',
        duration: '21:10',
        durationSeconds: 1270,
        free: false,
        price: 15,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Grand Théâtre — Les projecteurs s’allument.',
      },
    ],
  },
]

export const dramaCategories = ['Tout', 'Drame', 'Thriller', 'Romance', 'Mystère']

const makeChapter = (
  storyId: string,
  number: number,
  title: string,
  previewLine: string,
  content: string[],
  free = number <= 2
): Chapter => ({
  id: `${storyId}-c${number}`,
  number,
  title,
  free,
  price: free ? 0 : 10 + ((number - 1) % 2) * 5,
  minutes: 4 + (number % 3),
  previewLine,
  content,
})

export const stories: Story[] = [
  {
    id: 'the-silk-heirloom',
    title: 'L’Héritage de Soie',
    author: 'Khady Diallo',
    genre: 'Drame familial · Roman compagnon',
    category: 'Drame',
    synopsis:
      'Vingt ans avant La Maison de Soie, ce récit en feuilleton révèle le pacte secret qui a bâti la fortune des Almadies.',
    rating: '4,9',
    reads: '142 k',
    likes: '24 k',
    cover: ARTWORK.story3,
    banner: ARTWORK.houseOfSilk,
    accent: '#9c7838',
    badge: 'Original',
    exclusive: true,
    dramaId: 'house-of-silk',
    chapters: [
      makeChapter(
        'the-silk-heirloom',
        1,
        'Le rouleau de brocart d’or',
        'Bien avant la villa des Almadies, il n’existait qu’un atelier discret sur l’avenue Pompidou et une facture impayée.',
        [
          'Bien avant la villa des Almadies — avant les lustres de cristal, les escaliers de marbre et les dîners feutrés — il n’y avait qu’un atelier étroit donnant sur l’avenue Pompidou, embaumé de cèdre et de soie repassée.',
          'Soukeyna se tenait devant la table de coupe, un rouleau de brocart tissé d’or déroulé entre ses paumes. Dehors, Dakar vibrait sous la chaleur de fin d’après-midi ; dedans, seule l’horloge de laiton rythmait le silence.',
          '« Si nous signons avec la maison de Marseille, dit son mari sans lever les yeux du registre, nos filles ne connaîtront jamais le manque. Mais elles ne devront jamais savoir ce qu’il nous en a coûté. »',
          'Soukeyna effleura la trame du pouce. La soie semblait fragile à la bougie, songea-t-elle, alors qu’il faut une tension extrême pour la filer. Elle saisit la plume et apposa son nom de jeune fille sous le sceau.'
        ]
      ),
      makeChapter(
        'the-silk-heirloom',
        2,
        'L’enveloppe du notaire',
        'Trois hivers plus tard, une enveloppe crème glissée sous la porte changea les termes du pacte.',
        [
          'Trois hivers plus tard, la boutique s’était agrandie en trois salons. Les femmes les plus en vue de la ville arrivaient en berlines teintées avant le crépuscule pour des essayages à huis clos.',
          'Pourtant, chaque mardi, Soukeyna relevait elle-même le courrier. Lorsque l’enveloppe sans timbre arriva enfin, elle sut avant même de briser la cire qui l’avait envoyée.',
          'À l’intérieur reposait un unique reçu daté de 1998, contresigné par un homme que tout Dakar croyait disparu en mer.'
        ]
      ),
      makeChapter(
        'the-silk-heirloom',
        3,
        'Chandelles au Salon B',
        'Derrière les tentures de velours, deux sœurs découvrirent que l’héritage n’avait jamais été prévu à parts égales.',
        [
          'Le lustre du Salon B comptait trente-six ampoules, mais Soukeyna n’en allumait jamais plus de la moitié après minuit. La pénombre protège les secrets.',
          'Lorsque la jeune Maya descendit l’escalier pieds nus, elle surprit sa mère en train de brûler des feuillets un à un dans un brasero de cuivre — sans panique, avec une précision cérémonielle.',
          '« Souviens-toi du registre, murmura sa mère en entendant craquer le parquet. L’or s’efface. Les signatures demeurent. »'
        ],
        false
      ),
      makeChapter(
        'the-silk-heirloom',
        4,
        'Le dernier métier',
        'Sur son lit de mort, Soukeyna confia la véritable clé non à son fils aîné, mais à la fille qu’elle avait éloignée.',
        [
          'La pluie tambourinait contre les hautes fenêtres donnant sur l’océan. Les doigts fins de Soukeyna se refermèrent sur la petite clé de laiton glissée sous son oreiller.',
          '« Faites revenir Maya, ordonna-t-elle au notaire. Pas pour la maison. Pour ce qui dort sous le plancher de l’atelier. »',
          'À l’aube, l’orage s’était dissipé au-dessus des Almadies, et le message vers Paris partait déjà.'
        ],
        false
      ),
    ],
  },
  {
    id: 'under-the-dakar-sun',
    title: 'Sous le Soleil de Dakar',
    author: 'Aïssatou Ndiaye',
    genre: 'Romance · Contemporain',
    category: 'Romance',
    synopsis:
      'Aminata rentre à Dakar après dix ans à Paris pour vendre la maison de sa grand-mère — et retrouve Ibrahima, l’amour qu’elle avait fui.',
    rating: '4,9',
    reads: '128 k',
    likes: '21 k',
    cover: ARTWORK.story1,
    banner: ARTWORK.beforeTheTide,
    accent: '#b4693a',
    badge: 'Tendance',
    exclusive: true,
    dramaId: 'before-the-tide',
    chapters: [
      makeChapter(
        'under-the-dakar-sun',
        1,
        'Le portail bleu',
        'L’avion s’était posé à l’aube, et déjà Dakar sentait le sel et l’arachide grillée.',
        [
          'L’avion s’était posé à l’aube, et déjà Dakar sentait le sel marin et l’arachide grillée. Aminata avait travaillé dix ans à oublier cette odeur sous la pluie parisienne, mais une seule traversée de la Corniche suffit à tout ramener.',
          'La maison de la Médina n’avait pas vieilli. Le manguier dominait la cour, et le portail bleu grinçait toujours sur sa charnière du bas.',
          '« Tu es revenue », lança une voix depuis la terrasse voisine. Elle n’eut pas besoin de se retourner pour reconnaître Ibrahima.',
          '« Je viens vendre », répondit-elle en détestant ce tremblement dans sa voix. Il sourit doucement dans la lumière du matin : « On verra ça. »'
        ]
      ),
      makeChapter(
        'under-the-dakar-sun',
        2,
        'Café sous le manguier',
        'À sept heures le lendemain, Ibrahima l’attendait déjà près du puits avec deux tasses fumantes.',
        [
          'La nuit, la vieille maison craquait comme un livre dont on aurait oublié les dernières pages.',
          'Au lever du jour, Ibrahima s’appuyait contre le tronc du manguier : « Ta grand-mère m’avait demandé de veiller sur le toit. Et sur toi, le jour où tu arrêterais de courir. »',
          'Le café était parfumé au clou de girofle, trop sucré, exactement comme avant.'
        ]
      ),
      makeChapter(
        'under-the-dakar-sun',
        3,
        'Ce que la marée efface',
        'Ils marchèrent sur le sable mouillé de Yoff sans dire un mot, laissant l’océan effacer leurs traces.',
        [
          'Il existe des silences plus justes que les longs discours. En voyant les vagues effacer leurs pas, Aminata comprit que rentrer chez soi signifie parfois laisser la mer laver l’orgueil.',
          '« Pourquoi es-tu partie, vraiment ? » demanda-t-il alors que le ciel virait au cuivre. « Parce que je croyais que partir était la seule manière d’exister. »'
        ],
        false
      ),
    ],
  },
  {
    id: 'letters-from-plateau',
    title: 'Lettres du Plateau',
    author: 'Mariama Sy',
    genre: 'Polar · Mystère',
    category: 'Mystère',
    synopsis:
      'Le roman compagnon de Minuit à Dakar. Une enveloppe anonyme glissée sous la porte lance Nafi sur la piste d’une disparition vieille de vingt ans.',
    rating: '4,9',
    reads: '152 k',
    likes: '28 k',
    cover: ARTWORK.story4,
    banner: ARTWORK.midnightInDakar,
    accent: '#3b4e7a',
    badge: 'Tendance',
    dramaId: 'midnight-in-dakar',
    chapters: [
      makeChapter(
        'letters-from-plateau',
        1,
        'La photo anonyme',
        'Aucun timbre, aucun nom d’expéditeur — seulement le prénom de Nafi tracé à l’encre noire.',
        [
          'L’enveloppe avait été glissée avant l’aube sous sa porte : ni timbre, ni adresse, juste son prénom tracé d’une écriture anguleuse.',
          'À l’intérieur, une photo jaunie montrait une maison coloniale du Plateau, une femme de dos en manteau sombre, et une date entourée de rouge.',
          'Au verso, trois mots : « Demande à ta mère. » Mais sa mère s’était éteinte deux hivers plus tôt.'
        ]
      ),
      makeChapter(
        'letters-from-plateau',
        2,
        'Volets clos',
        'Au bout d’une ruelle paisible de la rue Carnot, la maison restait verrouillée depuis 2004.',
        [
          'La maison existait bel et bien derrière un rideau de bougainvilliers. Une voisine âgée baissa son balai en découvrant le cliché : « Personne n’y entre plus depuis la nuit où la voiture du juge a disparu. »'
        ]
      ),
      makeChapter(
        'letters-from-plateau',
        3,
        'Noms rayés',
        'Dans les archives d’un vieux quotidien, un article portait deux noms biffés — et un visage familier.',
        [
          'La poussière s’éleva des microfilms de 2004 tandis que Nafi parcourait les notes en marge. Au coin d’une photo de port figurait sa propre mère, jeune et souriante, bien avant sa naissance.'
        ],
        false
      ),
    ],
  },
  {
    id: 'heirs-of-the-baobab',
    title: 'Les Héritiers du Baobab',
    author: 'Ousmane Fall',
    genre: 'Historique · Saga familiale',
    category: 'Historique',
    synopsis:
      '1960. À l’aube de l’indépendance, trois enfants se retrouvent sous un baobab centenaire où repose un serment ancestral.',
    rating: '4,8',
    reads: '96 k',
    likes: '17 k',
    cover: ARTWORK.story2,
    banner: ARTWORK.bloodAndGold,
    accent: '#7a5a2e',
    badge: 'Nouveau',
    chapters: [
      makeChapter(
        'heirs-of-the-baobab',
        1,
        'Le serment sous les branches',
        'En avril 1960, les drapeaux claquaient au vent d’harmattan tandis que la famille Diop gardait le silence.',
        [
          'Le grand baobab dominait la cour, plus ancien que toutes les mémoires du village.',
          'Ce printemps-là, alors que les radios diffusaient les discours d’indépendance, Moussa rentra de Saint-Louis avec des livres reliés de cuir et une impatience nouvelle.',
          '« Cette terre est à nous tous », affirma-t-il. Son grand-père leva des yeux calmes : « Non, mon fils. C’est nous qui appartenons à cette terre. »'
        ]
      ),
      makeChapter(
        'heirs-of-the-baobab',
        2,
        'Pluie sur Saint-Louis',
        'Le long du fleuve, chaque rue vibrait au rythme des fanfares et des espoirs neufs.',
        [
          'Saint-Louis sentait le poisson séché, la brume du fleuve et le papier journal frais. En traversant le pont Faidherbe, Moussa sentait l’histoire s’accélérer sous ses pas.'
        ]
      ),
      makeChapter(
        'heirs-of-the-baobab',
        3,
        'Les racines',
        'Lorsque la sécheresse frappa, seuls ceux qui se souvenaient des anciens surent tenir.',
        [
          '« Une famille qui vend ses racines oublie comment rester debout quand le vent tourne », murmura l’aïeul à la jeune Fatou.'
        ],
        false
      ),
    ],
  },
  {
    id: 'the-griotte-oath',
    title: 'Le Serment de la Griotte',
    author: 'Aminata Sow',
    genre: 'Mystère · Tradition',
    category: 'Mystère',
    synopsis:
      'Gardienne de la mémoire de sept villages, Khady connaît le nom du meurtrier que la nuit a protégé — mais chanter la vérité briserait son propre sang.',
    rating: '4,8',
    reads: '88 k',
    likes: '15 k',
    cover: ARTWORK.story5,
    banner: ARTWORK.echoesOfGoree,
    accent: '#5a3a6a',
    badge: 'Nouveau',
    chapters: [
      makeChapter(
        'the-griotte-oath',
        1,
        'La mémoire de la vallée',
        'Une griotte n’invente rien ; elle porte ce que les autres n’osent pas écrire.',
        [
          'Khady connaissait chaque alliance, chaque dette et chaque trahison de la vallée. Lorsqu’un corps fut retrouvé au pied du fromager, sa voix trembla sur une seule note durant la veillée.'
        ]
      ),
      makeChapter(
        'the-griotte-oath',
        2,
        'Au pied du fromager',
        'La terre fraîchement retournée trahissait une chevalière en or enfouie avant l’aube.',
        [
          'Au crépuscule, Khady écarta la terre rouge et reconnut les armoiries de sa propre maison.'
        ]
      ),
      makeChapter(
        'the-griotte-oath',
        3,
        'Le chant témoin',
        'Sous la lueur des torches, Khady éleva sa voix et nomma ce que la peur avait caché.',
        [
          'Quand les tambours se turent, la vérité une fois chantée appartint au vent — nulle main ne pouvait la retenir.'
        ],
        false
      ),
    ],
  },
]

export const storyCategories = ['Tout', 'Drame', 'Romance', 'Mystère', 'Historique']

export const coinPacks: CoinPack[] = [
  { id: 'pack-starter', coins: 30, price: 500, label: 'Découverte' },
  { id: 'pack-popular', coins: 75, bonus: '+15 offertes', price: 1000, label: 'Populaire', popular: true },
  { id: 'pack-cinema', coins: 180, bonus: '+40 offertes', price: 2000, label: 'Cinéphile' },
  { id: 'pack-patron', coins: 500, bonus: '+120 offertes', price: 5000, label: 'Mécène AUREA' },
]

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'monthly',
    name: 'Pass AUREA Mensuel',
    price: 3500,
    period: 'mois',
    badge: 'RECOMMANDÉ',
    perks: [
      'Accès illimité à toutes les séries dramatiques et créations Originales',
      'Accès intégral à tous les récits et romans en feuilleton',
      'Streaming jusqu’en 4K HDR & 1080p',
      'Avant-premières exclusives · Résiliable à tout moment via Wave ou Orange Money',
    ],
  },
  {
    id: 'annual',
    name: 'Pass AUREA Annuel',
    price: 32000,
    period: 'an',
    savings: '−24 %',
    perks: [
      'Tout le Pass Mensuel pendant 12 mois complets',
      '100 pièces AUREA offertes sur votre portefeuille',
      'Téléchargements hors-ligne prioritaires',
      '1 profil invité inclus sur votre compte',
    ],
  },
]

export const videoQualities: VideoQuality[] = ['Auto (1080p)', '1080p HD', '720p', '480p']
