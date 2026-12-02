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
  badge?: 'Original' | 'New' | 'Exclusive'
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
  badge?: 'Original' | 'New' | 'Trending'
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
    title: 'House of',
    titleAccent: 'Silk',
    subtitle: 'AUREA ORIGINAL',
    genre: 'Family drama',
    category: 'Drama',
    synopsis:
      'A daughter returns to Dakar to claim her inheritance and discovers the one secret her family would pay anything to keep.',
    year: 2026,
    rating: '4.9',
    qualityBadge: 'HD',
    cast: ['Mame Diarra Ndiaye', 'Ibrahima Gueye', 'Ndeye Fatou Sow'],
    director: 'Cheikh Omar Diallo',
    image: ARTWORK.houseOfSilk,
    banner: ARTWORK.houseOfSilk,
    badge: 'Original',
    exclusive: true,
    trailerDuration: '1:42',
    trailerTagline: 'Every fortune in Almadies has a silent price.',
    companionStoryId: 'the-silk-heirloom',
    episodes: [
      {
        id: 'hos-e1',
        number: 1,
        title: 'The Will at Almadies',
        synopsis:
          'Ten years after leaving Dakar, Maya steps back into the family villa on the night the sealed testament is opened.',
        duration: '18:20',
        durationSeconds: 1100,
        free: true,
        price: 0,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Villa Almadies · 21:40 — The chandelier flickers as the notary breaks the wax seal.',
      },
      {
        id: 'hos-e2',
        number: 2,
        title: 'Silk & Ash',
        synopsis:
          'A private gala reveals that her late father’s textile empire was collateral for an unrecorded debt.',
        duration: '21:15',
        durationSeconds: 1275,
        free: true,
        price: 0,
        image: ARTWORK.theLastVow,
        previewCue: 'Grand Salon · Midnight — Two whispers behind velvet curtains change everything.',
      },
      {
        id: 'hos-e3',
        number: 3,
        title: 'What Mother Hid',
        synopsis:
          'Maya unlocks her mother’s private atelier and uncovers a ledger written in a name nobody dares speak.',
        duration: '24:05',
        durationSeconds: 1445,
        free: false,
        price: 15,
        image: ARTWORK.bloodAndGold,
        previewCue: 'Private Atelier · Dawn — A signature in gold ink proves the betrayal started decades ago.',
      },
      {
        id: 'hos-e4',
        number: 4,
        title: 'The Golden Ledger',
        synopsis:
          'Facing the board and her own brother, Maya must decide whether to burn the empire or claim the throne.',
        duration: '27:40',
        durationSeconds: 1660,
        free: false,
        price: 20,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Corniche Cliffs · Season Finale — One signature decides who owns Dakar’s oldest house.',
      },
    ],
  },
  {
    id: 'blood-and-gold',
    title: 'Blood & Gold',
    subtitle: 'AUREA ORIGINAL',
    genre: 'Dynasty · Thriller',
    category: 'Thriller',
    synopsis:
      'When Senegal’s oldest trading dynasty prepares for succession, a forgotten heir surfaces with proof that could shatter the family name.',
    year: 2026,
    rating: '4.9',
    qualityBadge: '4K HDR',
    cast: ['Oumar Seck', 'Adja Fatou Fall', 'Moussa Kane'],
    director: 'Amina Mbengue',
    image: ARTWORK.bloodAndGold,
    banner: ARTWORK.bloodAndGold,
    badge: 'Original',
    exclusive: true,
    trailerDuration: '1:55',
    trailerTagline: 'Loyalty is inherited. Power is taken.',
    episodes: [
      {
        id: 'bag-e1',
        number: 1,
        title: 'The Patriarch’s Oath',
        synopsis: 'El Hadji Mansour calls his three sons home before the harvest council convenes.',
        duration: '22:10',
        durationSeconds: 1330,
        free: true,
        price: 0,
        image: ARTWORK.bloodAndGold,
        previewCue: 'Saint-Louis Courtyard — The elder’s ring passes hands beneath silent stares.',
      },
      {
        id: 'bag-e2',
        number: 2,
        title: 'Gold From the River',
        synopsis: 'An unlisted shipment triggers an audit that reaches the presidential palace.',
        duration: '19:45',
        durationSeconds: 1185,
        free: true,
        price: 0,
        image: ARTWORK.echoesOfGoree,
        previewCue: 'Dakar Port · 04:15 — Custom seals broken before sunrise.',
      },
      {
        id: 'bag-e3',
        number: 3,
        title: 'The Second Heir',
        synopsis: 'A DNA dossier arrives during the family banquet, turning brothers into rivals.',
        duration: '23:30',
        durationSeconds: 1410,
        free: false,
        price: 15,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Banquet Hall — A toast cut short by an uninvited guest.',
      },
      {
        id: 'bag-e4',
        number: 4,
        title: 'Crown of Dust',
        synopsis: 'With the empire cornered, Mansour makes a devastating final move.',
        duration: '26:00',
        durationSeconds: 1560,
        free: false,
        price: 20,
        image: ARTWORK.bloodAndGold,
        previewCue: 'The Vault — Only one key fits the inner chest.',
      },
    ],
  },
  {
    id: 'before-the-tide',
    title: 'Before the Tide',
    subtitle: 'NEW SERIES',
    genre: 'Romance · Drama',
    category: 'Romance',
    synopsis:
      'On the cliffs of Ngor, a marine architect and a celebrated violinist have seven days before she boards a flight that will separate them forever.',
    year: 2026,
    rating: '4.8',
    qualityBadge: 'HD',
    cast: ['Fatima Zahra', 'Lamine Cissé', 'Coumba Ba'],
    director: 'Rokhaya Niang',
    image: ARTWORK.beforeTheTide,
    banner: ARTWORK.beforeTheTide,
    badge: 'New',
    exclusive: false,
    trailerDuration: '1:28',
    trailerTagline: 'Some promises are written only in high water.',
    companionStoryId: 'under-the-dakar-sun',
    episodes: [
      {
        id: 'btt-e1',
        number: 1,
        title: 'Ngor at Golden Hour',
        synopsis: 'A missed ferry forces two strangers to share the last pirogue back before dusk.',
        duration: '16:40',
        durationSeconds: 1000,
        free: true,
        price: 0,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Ngor Island — Amber sunlight turns the Atlantic to liquid copper.',
      },
      {
        id: 'btt-e2',
        number: 2,
        title: 'Salt & Strings',
        synopsis: 'An impromptu rehearsal inside an abandoned lighthouse sparks an undeniable bond.',
        duration: '18:10',
        durationSeconds: 1090,
        free: true,
        price: 0,
        image: ARTWORK.velvetHorizon,
        previewCue: 'Les Mamelles Lighthouse — A solo melody echoes over the breakers.',
      },
      {
        id: 'btt-e3',
        number: 3,
        title: 'The Ticket to Lyon',
        synopsis: 'Old ambitions collide when her conservatory scholarship letter arrives early.',
        duration: '20:05',
        durationSeconds: 1205,
        free: false,
        price: 15,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Plateau Café — Silence across two untouched espressos.',
      },
      {
        id: 'btt-e4',
        number: 4,
        title: 'Low Tide',
        synopsis: 'Morning arrives at Blaise Diagne Airport—and with it, an impossible choice.',
        duration: '22:50',
        durationSeconds: 1370,
        free: false,
        price: 15,
        image: ARTWORK.echoesOfGoree,
        previewCue: 'Departure Gate — The final boarding call fades behind footsteps.',
      },
    ],
  },
  {
    id: 'midnight-in-dakar',
    title: 'Midnight in Dakar',
    subtitle: 'AUREA ORIGINAL',
    genre: 'Noir · Mystery',
    category: 'Mystery',
    synopsis:
      'When a prominent judge vanishes along the rain-swept Corniche, Inspector Nafi Sarr uncovers a conspiracy linking city hall to an unsolved case from 2004.',
    year: 2026,
    rating: '4.9',
    qualityBadge: '4K HDR',
    cast: ['Awa Sène', 'Babacar Ndiaye', 'Samba Diop'],
    director: 'Malick Touré',
    image: ARTWORK.midnightInDakar,
    banner: ARTWORK.midnightInDakar,
    badge: 'Original',
    exclusive: true,
    trailerDuration: '1:48',
    trailerTagline: 'The rain washes the streets. Never the truth.',
    companionStoryId: 'letters-from-plateau',
    episodes: [
      {
        id: 'mid-e1',
        number: 1,
        title: 'Corniche West, 00:14',
        synopsis: 'An abandoned luxury sedan with the engine still warm draws Inspector Sarr into the storm.',
        duration: '20:30',
        durationSeconds: 1230,
        free: true,
        price: 0,
        image: ARTWORK.midnightInDakar,
        previewCue: 'Corniche Ouest — Blue sirens cut through Atlantic rain.',
      },
      {
        id: 'mid-e2',
        number: 2,
        title: 'The Black Notebook',
        synopsis: 'Surveillance footage from a Plateau hotel reveals a woman nobody at the precinct recognizes.',
        duration: '22:15',
        durationSeconds: 1335,
        free: true,
        price: 0,
        image: ARTWORK.plateauPact,
        previewCue: 'Precinct Archive — Reel #42 stops at frame 01:18.',
      },
      {
        id: 'mid-e3',
        number: 3,
        title: 'Rufisque Pier',
        synopsis: 'A key witness agrees to meet at midnight, only for the streetlights to cut out.',
        duration: '23:45',
        durationSeconds: 1425,
        free: false,
        price: 15,
        image: ARTWORK.midnightInDakar,
        previewCue: 'Rufisque Pier — Footsteps behind the warehouse.',
      },
      {
        id: 'mid-e4',
        number: 4,
        title: 'Before Dawn',
        synopsis: 'Sarr corners the architect of the cover-up inside the empty courthouse.',
        duration: '25:10',
        durationSeconds: 1510,
        free: false,
        price: 20,
        image: ARTWORK.theLastVow,
        previewCue: 'Courthouse Rotunda — One confession before the 6 AM press briefing.',
      },
    ],
  },
  {
    id: 'the-last-vow',
    title: 'The Last Vow',
    subtitle: 'NEW SERIES',
    genre: 'Psychological Thriller',
    category: 'Thriller',
    synopsis:
      'Minutes before walking down the aisle in Dakar’s grandest wedding of the decade, Khady receives a voice note proving her fiancé is not who he claims.',
    year: 2026,
    rating: '4.8',
    qualityBadge: 'HD',
    cast: ['Khady Diagne', 'Pape Moussa', 'Binta Gueye'],
    director: 'Marième Sylla',
    image: ARTWORK.theLastVow,
    banner: ARTWORK.theLastVow,
    badge: 'New',
    exclusive: false,
    trailerDuration: '1:35',
    trailerTagline: 'Say “I do” — or walk out alive.',
    episodes: [
      {
        id: 'tlv-e1',
        number: 1,
        title: 'Ivory Lace',
        synopsis: 'Three hundred guests wait in the cathedral while Khady’s phone lights up in the dressing room.',
        duration: '17:50',
        durationSeconds: 1070,
        free: true,
        price: 0,
        image: ARTWORK.theLastVow,
        previewCue: 'Bridal Suite — A trembling hand hovers over the encrypted audio file.',
      },
      {
        id: 'tlv-e2',
        number: 2,
        title: 'The Best Man’s Alibi',
        synopsis: 'Smiling through the reception, Khady quietly verifies who paid for the offshore account.',
        duration: '19:20',
        durationSeconds: 1160,
        free: true,
        price: 0,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Champagne Terrace — Every toast hides an interrogation.',
      },
      {
        id: 'tlv-e3',
        number: 3,
        title: 'Room 408',
        synopsis: 'A missing passport in the honeymoon suite forces both families into an emergency truce.',
        duration: '21:40',
        durationSeconds: 1300,
        free: false,
        price: 15,
        image: ARTWORK.midnightInDakar,
        previewCue: 'Hotel Radisson — Keycard logs don’t lie.',
      },
      {
        id: 'tlv-e4',
        number: 4,
        title: 'The Altar',
        synopsis: 'Khady takes the microphone in front of Dakar’s elite and rewrites the ending.',
        duration: '24:00',
        durationSeconds: 1440,
        free: false,
        price: 20,
        image: ARTWORK.theLastVow,
        previewCue: 'Grand Ballroom — Dead silence as the spotlight turns.',
      },
    ],
  },
  {
    id: 'echoes-of-goree',
    title: 'Echoes of Gorée',
    subtitle: 'AUREA ORIGINAL',
    genre: 'Historical · Drama',
    category: 'Drama',
    synopsis:
      'Across three generations on Gorée Island, a family of archivists guards a collection of letters that bridges two continents.',
    year: 2025,
    rating: '4.7',
    qualityBadge: 'HD',
    cast: ['Djibril Mbaye', 'Aïcha Konaté', 'Sidy Ndiaye'],
    director: 'Ousmane Sembène Jr.',
    image: ARTWORK.echoesOfGoree,
    banner: ARTWORK.echoesOfGoree,
    badge: 'Original',
    exclusive: true,
    trailerDuration: '1:50',
    trailerTagline: 'Every wall on the island remembers.',
    episodes: [
      {
        id: 'eog-e1',
        number: 1,
        title: 'The Sea Wall',
        synopsis: 'A storm uncovers a brass box buried beneath the family archive.',
        duration: '20:10',
        durationSeconds: 1210,
        free: true,
        price: 0,
        image: ARTWORK.echoesOfGoree,
        previewCue: 'Gorée Harbour — Morning mist over ochre facades.',
      },
      {
        id: 'eog-e2',
        number: 2,
        title: '1962',
        synopsis: 'Flashbacks trace a secret correspondence between a poet and a ship captain.',
        duration: '21:40',
        durationSeconds: 1300,
        free: true,
        price: 0,
        image: ARTWORK.bloodAndGold,
        previewCue: 'Old Archive — Ink faded by sixty summers.',
      },
      {
        id: 'eog-e3',
        number: 3,
        title: 'Return Crossing',
        synopsis: 'A descendant from Lisbon arrives seeking the final missing page.',
        duration: '22:00',
        durationSeconds: 1320,
        free: false,
        price: 15,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Pier — Two worlds meet at midday.',
      },
    ],
  },
  {
    id: 'the-plateau-pact',
    title: 'The Plateau Pact',
    subtitle: 'SERIES',
    genre: 'Corporate · Mystery',
    category: 'Mystery',
    synopsis:
      'Inside Dakar’s gleaming financial district, a young investment analyst realizes the green-energy merger she championed is laundering more than capital.',
    year: 2025,
    rating: '4.8',
    qualityBadge: 'HD',
    cast: ['Khadija Sy', 'Moustapha Diop', 'Youssouf Faye'],
    director: 'Idrissa Wade',
    image: ARTWORK.plateauPact,
    banner: ARTWORK.plateauPact,
    exclusive: false,
    trailerDuration: '1:30',
    trailerTagline: 'Trust the numbers. Question the founders.',
    episodes: [
      {
        id: 'tpp-e1',
        number: 1,
        title: 'Term Sheet',
        synopsis: 'An overnight audit exposes an anomalous transfer through Banjul.',
        duration: '19:00',
        durationSeconds: 1140,
        free: true,
        price: 0,
        image: ARTWORK.plateauPact,
        previewCue: 'Floor 18 — City lights flicker beneath glass.',
      },
      {
        id: 'tpp-e2',
        number: 2,
        title: 'Closed Door',
        synopsis: 'Her mentor offers a promotion on one condition: sign without reading Annex C.',
        duration: '20:45',
        durationSeconds: 1245,
        free: true,
        price: 0,
        image: ARTWORK.midnightInDakar,
        previewCue: 'Boardroom — A gold pen rests beside the contract.',
      },
      {
        id: 'tpp-e3',
        number: 3,
        title: 'Whistleblower',
        synopsis: 'With her badge revoked, she races to copy the server backup.',
        duration: '22:15',
        durationSeconds: 1335,
        free: false,
        price: 15,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Data Vault — 90 seconds before security sweep.',
      },
    ],
  },
  {
    id: 'velvet-horizon',
    title: 'Velvet Horizon',
    subtitle: 'SERIES',
    genre: 'Romance · Music',
    category: 'Romance',
    synopsis:
      'A rising Afrobeats producer and a classical kora virtuoso collide during a winter residency along the Petite Côte.',
    year: 2025,
    rating: '4.7',
    qualityBadge: 'HD',
    cast: ['Seynabou Thiam', 'Doudou Ndiaye', 'Amina Gueye'],
    director: 'Salimata Diallo',
    image: ARTWORK.velvetHorizon,
    banner: ARTWORK.velvetHorizon,
    exclusive: false,
    trailerDuration: '1:25',
    trailerTagline: 'Two rhythms. One unforgettable season.',
    episodes: [
      {
        id: 'vh-e1',
        number: 1,
        title: 'Saly Sessions',
        synopsis: 'Power cuts force an analog midnight session by candlelight.',
        duration: '17:15',
        durationSeconds: 1035,
        free: true,
        price: 0,
        image: ARTWORK.velvetHorizon,
        previewCue: 'Beach Studio — 21 strings meet an 808.',
      },
      {
        id: 'vh-e2',
        number: 2,
        title: 'Gold Vinyl',
        synopsis: 'A label executive threatens to pull funding unless they go commercial.',
        duration: '18:50',
        durationSeconds: 1130,
        free: true,
        price: 0,
        image: ARTWORK.beforeTheTide,
        previewCue: 'Mixing Room — Headphones off, voices raised.',
      },
      {
        id: 'vh-e3',
        number: 3,
        title: 'Encore',
        synopsis: 'Their debut live showcase draws an unexpected crowd in Dakar.',
        duration: '21:10',
        durationSeconds: 1270,
        free: false,
        price: 15,
        image: ARTWORK.houseOfSilk,
        previewCue: 'Grand Théâtre — Stage lights rise.',
      },
    ],
  },
]

export const dramaCategories = ['All', 'Drama', 'Thriller', 'Romance', 'Mystery']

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
    title: 'The Silk Heirloom',
    author: 'Khady Diallo',
    genre: 'Family Drama · Companion Novel',
    category: 'Drama',
    synopsis:
      'Set twenty years before the events of House of Silk, this serialized novella reveals the forbidden bargain that built the Almadies silk fortune.',
    rating: '4.9',
    reads: '142k',
    likes: '24k',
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
        'The Bolt of Gold Brocade',
        'Before the villa in Almadies existed, there was only one storefront on Avenue Pompidou and an unpaid invoice.',
        [
          'Before the villa in Almadies existed—before the crystal chandeliers, the marble staircases, and the hushed dinner parties—there was only a narrow atelier off Avenue Pompidou smelling of cedarwood and pressed silk.',
          'Soukeyna stood at the cutting table with a bolt of gold-threaded brocade unrolled between her palms. Outside, Dakar hummed in the late afternoon heat, taxis honking past the acacia trees. Inside, only the brass clock ticked.',
          '“If we sign with the Marseille house,” her husband said without looking up from the ledger, “our daughters will never know hunger. And they will never know what we owed to get here.”',
          'Soukeyna ran her thumb along the weave. Silk looked delicate under candlelight, she thought, yet it took unbearable tension to spin. She lifted the fountain pen and signed her maiden name beneath the seal.'
        ]
      ),
      makeChapter(
        'the-silk-heirloom',
        2,
        'The Notary’s Envelope',
        'Three winters later, an unmarked cream envelope slipped under the showroom door changed the terms of the pact.',
        [
          'Three winters later, the boutique had expanded into three salons. Prominent women arrived in tinted sedans before twilight to be fitted in privacy.',
          'Yet every Tuesday, Soukeyna checked the iron letterbox herself. When the cream envelope finally arrived—postmarked neither from Marseille nor Abidjan—she knew before breaking the wax seal who had sent it.',
          'Inside lay a single receipt dated 1998, countersigned by a man everyone in Dakar believed had boarded a ship for Buenos Aires and vanished at sea.'
        ]
      ),
      makeChapter(
        'the-silk-heirloom',
        3,
        'Candlelight in Salon B',
        'Behind closed velvet drapes, two sisters discovered that their inheritance was never meant to be divided equally.',
        [
          'The chandelier in Salon B had thirty-six bulbs, though Soukeyna only ever lit half of them after midnight. Shadows were kinder to secrets.',
          'When young Maya crept down the gallery stairs in her silk nightgown, she saw her mother burning pages one by one in a brass brazier—not out of panic, but with slow, ceremonial precision.',
          '“Remember the ledger,” her mother whispered when she heard the floorboard creak. “Gold fades. Signatures endure.”'
        ],
        false
      ),
      makeChapter(
        'the-silk-heirloom',
        4,
        'The Final Loom',
        'On her deathbed, Soukeyna entrusted the true key not to her eldest son, but to the daughter she had sent away.',
        [
          'Rain tapped against the tall windows overlooking the Atlantic. Soukeyna’s fingers, frail yet steady, closed around the tarnished brass key tucked beneath her pillow.',
          '“Tell Maya to come home,” she instructed the family lawyer. “Not for the house. For what lies beneath the floorboards of the atelier.”',
          'By dawn, the storm had cleared over Almadies, and the telegram to Paris was already on its way.'
        ],
        false
      ),
    ],
  },
  {
    id: 'under-the-dakar-sun',
    title: 'Under the Dakar Sun',
    author: 'Aïssatou Ndiaye',
    genre: 'Romance · Contemporary',
    category: 'Romance',
    synopsis:
      'Aminata returns to Dakar after ten years in Paris to sell her grandmother’s Medina house—only to cross paths with Ibrahima, the love she walked away from.',
    rating: '4.9',
    reads: '128k',
    likes: '21k',
    cover: ARTWORK.story1,
    banner: ARTWORK.beforeTheTide,
    accent: '#b4693a',
    badge: 'Trending',
    exclusive: true,
    dramaId: 'before-the-tide',
    chapters: [
      makeChapter(
        'under-the-dakar-sun',
        1,
        'The Blue Gate',
        'The plane touched down at dawn, and Dakar already smelled of Atlantic salt and roasted peanuts.',
        [
          'The plane touched down at dawn, and already Dakar smelled of sea salt and roasted peanuts. Aminata had spent ten years trying to overwrite that scent with Parisian rain and espresso, yet one drive along the Corniche undid a decade of careful distance.',
          'The house in the Medina had hardly aged. The mango tree leaned higher over the courtyard, and the blue iron gate still groaned on its lower hinge when she pushed it open.',
          '“You came back,” a voice said from the adjoining terrace. She did not need to turn around. Ten years, and Ibrahima still spoke ordinary sentences as though they were confessions.',
          '“I came to sell,” she replied, hating the small tremor in her voice. He smiled faintly in the morning light. “We’ll see about that.”'
        ]
      ),
      makeChapter(
        'under-the-dakar-sun',
        2,
        'Coffee Under the Mango Tree',
        'At seven the next morning, Ibrahima was already leaning by the courtyard well with two cups.',
        [
          'At night, the old house breathed and settled around her like a book whose ending she had forgotten.',
          'By sunrise, Ibrahima stood beneath the mango tree holding two steaming enamel mugs. “Your grandmother asked me to keep an eye on the roof,” he said gently. “And on you, whenever you finally stopped running.”',
          'Aminata took the cup. The coffee was spiced with cloves, far too sweet, and impossibly familiar.'
        ]
      ),
      makeChapter(
        'under-the-dakar-sun',
        3,
        'What the Tide Erases',
        'They walked the wet sand at Yoff without speaking, letting the Atlantic erase their footprints.',
        [
          'There are silences heavier than arguments. Watching the tide erase their steps behind them, Aminata wondered if homecoming meant trusting the sea to wash clean what pride had hardened.',
          '“Why did you really leave?” he asked as the sun dipped amber toward the horizon. She watched a distant fishing pirogue crest a wave. “Because I thought leaving was the only way to become myself.”',
          '“And did you?” he asked softly. She did not answer—because standing beside him, she felt more whole than she had in ten years.'
        ],
        false
      ),
    ],
  },
  {
    id: 'letters-from-plateau',
    title: 'Letters from Plateau',
    author: 'Mariama Sy',
    genre: 'Noir · Mystery',
    category: 'Mystery',
    synopsis:
      'The companion thriller to Midnight in Dakar. An unsigned envelope beneath Nafi’s door sets off an investigation twenty years in the making.',
    rating: '4.9',
    reads: '152k',
    likes: '28k',
    cover: ARTWORK.story4,
    banner: ARTWORK.midnightInDakar,
    accent: '#3b4e7a',
    badge: 'Trending',
    dramaId: 'midnight-in-dakar',
    chapters: [
      makeChapter(
        'letters-from-plateau',
        1,
        'The Unsigned Photograph',
        'No stamp, no return address—only Nafi’s first name written in dark fountain ink.',
        [
          'The envelope had been slipped beneath the door before dawn—no stamp, no postmark, only her first name inked in an angular hand she did not recognize.',
          'Inside lay a curled photograph of a colonial townhouse in Plateau, a woman seen from behind in a dark coat, and a date circled twice in crimson.',
          'Nafi turned the photograph over. Written across the back were three words: “Ask your mother.” Her chest tightened; her mother had died two winters ago, taking half the neighborhood’s memories with her.'
        ]
      ),
      makeChapter(
        'letters-from-plateau',
        2,
        'Shutters Closed',
        'At the end of a quiet Plateau street, the shutters had remained locked since 2004.',
        [
          'The house existed. Nafi found it behind bougainvillea vines on a silent side street off Rue Carnot, its wooden shutters bolted tight.',
          'An elderly neighbor sweeping the steps lowered her broom when Nafi showed the photograph. “Nobody steps inside that gate,” the woman murmured. “Not since the night the judge’s car vanished.”'
        ]
      ),
      makeChapter(
        'letters-from-plateau',
        3,
        'Redacted Ink',
        'In the basement archives of Le Soleil, an old clipping bore two crossed-out names—and one familiar face.',
        [
          'Dust rose from the 2004 microfiche binder as Nafi traced the margin notes. A coastal disappearance, three witnesses who recanted, and at the bottom corner of the press photo, a younger version of her own mother standing beside the harbor gate.',
          'The past, Nafi realized, never stays buried in Dakar. It waits patiently for someone stubborn enough to ask.'
        ],
        false
      ),
    ],
  },
  {
    id: 'heirs-of-the-baobab',
    title: 'Heirs of the Baobab',
    author: 'Ousmane Fall',
    genre: 'Historical · Family Saga',
    category: 'Historical',
    synopsis:
      '1960. As the nation awakens to independence, three siblings gather beneath an ancient baobab where an ancestral secret threatens to divide them.',
    rating: '4.8',
    reads: '96k',
    likes: '17k',
    cover: ARTWORK.story2,
    banner: ARTWORK.bloodAndGold,
    accent: '#7a5a2e',
    badge: 'New',
    chapters: [
      makeChapter(
        'heirs-of-the-baobab',
        1,
        'The Oath Beneath the Branches',
        'In April 1960, flags snapped in the harmattan wind while the Diop family met in silence.',
        [
          'The great baobab stood at the center of the compound, older than memory, its silver bark scarred by generations of promises.',
          'That spring, while transistor radios crackled with speeches of independence, Moussa returned from Saint-Louis carrying leather-bound books and a restlessness he could no longer disguise.',
          '“This land belongs to all of us,” he argued. His grandfather looked up from his woven mat with calm eyes. “No, my son. We belong to the land, if we are wise enough to listen.”'
        ]
      ),
      makeChapter(
        'heirs-of-the-baobab',
        2,
        'Saint-Louis Rain',
        'Along the riverfront, every street corner pulsed with brass bands and new beginnings.',
        [
          'Saint-Louis smelled of smoked fish, river mist, and fresh newsprint. Walking past the Faidherbe Bridge, Moussa felt history accelerating beneath his boots.',
          'Yet back in the quiet village courtyard, the ancient tree grew at its own unhurried century-old cadence, indifferent to the urgency of young men.'
        ]
      ),
      makeChapter(
        'heirs-of-the-baobab',
        3,
        'Roots',
        'When the long drought came, only those who remembered the old ways survived.',
        [
          'The rains failed for two seasons. Beneath the broad shade of the baobab, young Fatou learned that real inheritance is never gold or deeds—it is endurance.',
          '“A family that sells its roots,” the grandfather told her, “forgets how to stand when the wind turns.”'
        ],
        false
      ),
    ],
  },
  {
    id: 'the-griotte-oath',
    title: 'The Griotte’s Oath',
    author: 'Aminata Sow',
    genre: 'Mystery · Tradition',
    category: 'Mystery',
    synopsis:
      'Keeper of every family lineage in the valley, Khady knows the name behind a murder the village swore to forget—but singing the truth could destroy her own bloodline.',
    rating: '4.8',
    reads: '88k',
    likes: '15k',
    cover: ARTWORK.story5,
    banner: ARTWORK.echoesOfGoree,
    accent: '#5a3a6a',
    badge: 'New',
    chapters: [
      makeChapter(
        'the-griotte-oath',
        1,
        'Memory of the Valley',
        'A griotte never invents history; she carries what others cannot bear to write down.',
        [
          'Khady knew every marriage pact, every unpaid debt, and every quiet betrayal across seven villages. That was the duty of her voice.',
          'Yet on the morning a stranger’s body was found beneath the silk-cotton tree, a heavier silence settled over the courtyard. When she sang at the vigil, her voice faltered on a single name—and one man in the front row looked up sharply.'
        ]
      ),
      makeChapter(
        'the-griotte-oath',
        2,
        'Beneath the Silk-Cotton Tree',
        'Freshly turned earth betrayed a gold signet ring buried hurriedly before dawn.',
        [
          'At dusk, Khady knelt beside the gnarled roots and brushed away the red soil. Her fingers closed around a hammered gold signet bearing the crest of her own uncle’s house.',
          'To sing the truth at tomorrow’s gathering meant breaking her family apart. To remain silent meant breaking her sacred oath.'
        ]
      ),
      makeChapter(
        'the-griotte-oath',
        3,
        'The Song of Witness',
        'Under torchlight, Khady lifted her voice and let the melody name what fear had hidden.',
        [
          'When the drums fell still beneath the moon, Khady began not with praise, but with the oldest proverb in the valley. Every eye turned toward the elder bench.',
          'Truth, once sung aloud, belongs to the wind—no hand can pull it back.'
        ],
        false
      ),
    ],
  },
]

export const storyCategories = ['All', 'Drama', 'Romance', 'Mystery', 'Historical']

export const coinPacks: CoinPack[] = [
  { id: 'pack-starter', coins: 30, price: 500, label: 'Starter Pack' },
  { id: 'pack-popular', coins: 75, bonus: '+15 bonus', price: 1000, label: 'Most Popular', popular: true },
  { id: 'pack-cinema', coins: 180, bonus: '+40 bonus', price: 2000, label: 'Cinema Bundle' },
  { id: 'pack-patron', coins: 500, bonus: '+120 bonus', price: 5000, label: 'AUREA Patron' },
]

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'monthly',
    name: 'AUREA Pass Monthly',
    price: 3500,
    period: 'month',
    badge: 'RECOMMENDED',
    perks: [
      'Unlimited access to all Premium Dramas & Originals',
      'Full access to all serialized Stories & Companion Novels',
      'Up to 4K HDR & 1080p streaming quality',
      'Early premiere access · Cancel anytime via Wave or Orange Money',
    ],
  },
  {
    id: 'annual',
    name: 'AUREA Pass Annual',
    price: 32000,
    period: 'year',
    savings: 'Save 24%',
    perks: [
      'Everything in Monthly Pass for 12 full months',
      '100 bonus AUREA Coins for gifting & exclusive premieres',
      'Priority offline episode downloads',
      'Invite 1 family profile on your account',
    ],
  },
]

export const videoQualities: VideoQuality[] = ['Auto (1080p)', '1080p HD', '720p', '480p']
