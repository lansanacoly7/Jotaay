export type Episode = { id: string; number: number; title: string; duration: string; free: boolean; price: number; image: string; video?: string | null }
export type Series = { id: string; title: string; genre: string; category: string; synopsis: string; year: number; rating?: string; episodes: Episode[]; image: string; banner: string; badge?: string; exclusive?: boolean }

const photos = {
  hero: 'photo-1531058020387-3be344556be6',
  portrait1: 'photo-1531123897727-8f129e1688ce',
  portrait2: 'photo-1500648767791-00dcc994a43e',
  portrait3: 'photo-1534528741775-53994a69daeb',
  portrait4: 'photo-1506794778202-cad84cf45f1d',
  portrait5: 'photo-1517841905240-472988babdf9',
  portrait6: 'photo-1508214751196-bcfd4ca60f91',
  city: 'photo-1516026672322-bc52d61a55d5',
  city2: 'photo-1489493585363-d69421e0edd3',
  sunset: 'photo-1518837695005-2083093ee35b',
}
const image = (id: string, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`
const descriptions = [
  'À Dakar, une journaliste découvre que le silence de sa famille cache un pacte vieux de vingt ans. Pour connaître la vérité, elle devra risquer tout ce qu’elle aime.',
  'Une enveloppe anonyme, une maison au Plateau et des secrets que tout le quartier croyait enterrés. L’enquête de Nafi va bouleverser les siens.',
  'Ils viennent de deux mondes que tout oppose. Mais à Dakar, le cœur n’obéit ni aux familles, ni aux règles, ni aux apparences.',
  'Au décès de leur père, trois enfants se retrouvent autour d’un héritage inattendu. Le plus précieux n’est peut-être pas celui qu’ils imaginent.',
  'Une nuit suffit pour faire basculer une vie. Quand un témoin disparaît, Awa n’a que quelques heures pour découvrir qui tire les ficelles.',
  'Mariama a promis de choisir sa liberté. Entre amour, famille et rêves d’ailleurs, elle va apprendre qu’une promesse peut aussi se faire à soi-même.',
  'La vie parfaite de Khady tient à un fil. Une vidéo publiée par erreur révèle les fissures d’un monde où chacun joue un rôle.',
  'Un vieux carnet mène l’inspecteur Sarr à la dernière personne qu’il aurait voulu soupçonner. L’affaire la plus personnelle de sa carrière.',
]
const titles = ['Le Prix du Silence', 'Les Secrets de Dakar', 'Un Amour Interdit', "L'Héritage", 'Nuit Rouge', 'La Promesse de Mariama', 'Derrière les Apparences', 'Le Dernier Témoin']
const genres = ['Thriller · Drame', 'Mystère · Suspense', 'Romance', 'Drame familial', 'Thriller · Action', 'Romance · Drame', 'Mystère', 'Policier']
const episodeNames = [
  ['La lettre oubliée', 'Le dîner de trop', 'Une voix dans la nuit', 'Le prix à payer', 'Ce que l’on tait', 'La vérité en face'],
  ['La maison du Plateau', 'Le portrait disparu', 'Le voisin d’en face', 'Minuit à Dakar', 'Les noms effacés', 'La dernière clé'],
  ['Un regard de trop', 'Le monde entre nous', 'Le choix des familles', 'À contre-courant', 'L’autre promesse', 'Le jour d’après'],
  ['Le testament', 'Trois parts', 'La chambre fermée', 'Le secret de Baba', 'Tout ce qui reste', 'La maison ensemble'],
  ['23 h 17', 'La passagère', 'Dans le rétroviseur', 'Le témoin', 'Sans issue', 'À l’aube'],
  ['La promesse', 'Le départ', 'Les mots de maman', 'Le choix de Mariama', 'Un autre chemin', 'La fête des possibles'],
  ['Image parfaite', 'La publication', 'Les coulisses', 'Sans filtre', 'Ce qu’on montre', 'Vraie vie'],
  ['Le carnet bleu', 'Un vieil ami', 'La piste de Rufisque', 'Le dernier appel', 'L’ombre du passé', 'Le témoin parle'],
]
const faces = [photos.portrait1, photos.portrait2, photos.portrait3, photos.portrait4, photos.portrait5, photos.portrait6, photos.city, photos.city2]
export const series: Series[] = titles.map((title, i) => ({
  id: `series-${i + 1}`, title, genre: genres[i], category: ['Drame', 'Mystère', 'Romance', 'Drame', 'Action', 'Romance', 'Mystère', 'Policier'][i],
  synopsis: descriptions[i], year: 2025 - (i % 3), rating: ['4.9', '4.8', '4.7', '4.9', '4.8', '4.9', '4.6', '4.8'][i],
  image: image(faces[i]), banner: image([photos.hero, photos.city2, photos.portrait3, photos.city, photos.sunset, photos.portrait5, photos.portrait6, photos.portrait4][i], 1800),
  badge: i === 0 ? 'TENDANCE' : i === 3 ? 'NOUVEAU' : i === 5 ? 'EXCLUSIF' : undefined, exclusive: i === 5 || i === 0,
  episodes: episodeNames[i].map((name, n) => ({ id: `s${i + 1}-e${n + 1}`, number: n + 1, title: name, duration: `${n === 2 ? 2 : 1}:${n % 2 ? '48' : '32'}`, free: n < 2, price: 15 + (n % 3) * 5, image: image(faces[(i + n) % faces.length], 600) }))
}))

export let heroSeries = series[0]
export const coinPacks = [
  { price: 300, coins: 30, label: 'Découverte' },
  { price: 500, coins: 55, label: 'Populaire' },
  { price: 1000, coins: 120, label: 'Meilleure valeur' },
  { price: 2000, coins: 260, label: 'Grand passionné' },
]
export const categories = ['Tout', 'Drame', 'Mystère', 'Romance', 'Action', 'Policier']

export type Chapter = { id: string; number: number; title: string; free: boolean; price: number; minutes: number; content: string[] }
export type Book = { id: string; title: string; author: string; genre: string; category: string; synopsis: string; rating?: string; reads?: string; likes?: string; cover: string; banner: string; color: string; badge?: string; exclusive?: boolean; seriesId?: string; chapters: Chapter[] }

const chapter = (bookId: string, n: number, title: string, content: string[], free = n <= 2): Chapter => ({ id: `${bookId}-c${n}`, number: n, title, free, price: free ? 0 : 10 + (n % 3) * 5, minutes: 3 + (n % 4), content })

export const books: Book[] = [
  {
    id: 'book-1', title: 'Sous le Soleil de Dakar', author: 'Aïssatou Ndiaye', genre: 'Romance · Contemporain', category: 'Romance',
    synopsis: "Aminata rentre à Dakar après dix ans à Paris pour vendre la maison de sa grand-mère. Elle pensait repartir en une semaine. Elle n’avait pas prévu de retomber sur Ibrahima, l’amour qu’elle avait fui, ni de découvrir que le vieux quartier de la Médina a encore tant de choses à lui dire.",
    rating: '4.9', reads: '128 k', likes: '21 k', cover: photos.portrait3, banner: photos.city2, color: '#c76b3a', badge: 'TENDANCE', exclusive: true,
    chapters: [
      chapter('book-1', 1, 'Le retour', [
        "L’avion s’était posé à l’aube, et déjà Dakar sentait le sel et l’arachide grillée. Aminata avait oublié cette odeur-là, ou plutôt elle avait travaillé dix ans à l’oublier, à la recouvrir de parfums parisiens et de cafés pressés. Mais le taxi longeait maintenant la côte, et la mer, grise et rose à la fois, lui rappelait chaque été de son enfance.",
        "La maison de la Médina n’avait pas changé. Le crépi s’écaillait un peu plus, le manguier avait grandi, et la porte bleue grinçait toujours de la même façon. Aminata posa sa valise dans la cour, ferma les yeux, et laissa la chaleur l’envelopper comme une main posée sur l’épaule.",
        "« Tu es revenue. » La voix venait du mur mitoyen. Elle n’eut pas besoin de se retourner pour savoir qui parlait. Dix ans, et Ibrahima avait toujours cette manière de dire les choses simples comme si elles étaient graves.",
        "Elle se retourna lentement. Il avait vieilli, un peu, les épaules plus larges, le regard plus calme. « Je viens vendre, » répondit-elle, et elle détesta le tremblement dans sa propre voix. « Vendre, » répéta-t-il, comme si le mot était une plaisanterie. « On verra ça. » Le manguier laissa tomber une fleur entre eux, et aucun des deux ne la ramassa."
      ]),
      chapter('book-1', 2, 'La maison bleue', [
        "La nuit, la maison craquait de partout. Aminata, allongée sur le vieux lit de sa grand-mère, écoutait ces bruits familiers et se sentait à la fois chez elle et étrangère, comme si elle feuilletait un livre dont elle aurait oublié la fin.",
        "Au matin, Ibrahima était déjà là, adossé au manguier, deux cafés à la main. « Ta grand-mère m’avait demandé de veiller sur la maison, » dit-il en lui tendant un gobelet. « Et sur toi, accessoirement. » Aminata sourit malgré elle. Le café était trop sucré, exactement comme avant."
      ]),
      chapter('book-1', 3, 'Ce que la mer emporte', [
        "Ils marchèrent sur la plage sans parler, parce qu’il y a des silences qui en disent plus que les mots. Les vagues emportaient les traces de leurs pas à mesure qu’ils avançaient, et Aminata pensa que c’était peut-être ça, rentrer chez soi : accepter que la mer efface tout et revienne quand même.",
        "« Pourquoi tu es partie, vraiment ? » demanda-t-il enfin. Elle chercha la réponse dans l’horizon, là où le ciel et l’eau se confondaient. « Parce que je croyais qu’ailleurs, c’était mieux. » Il hocha la tête, sans juger. « Et c’était mieux ? » Elle ne répondit pas. La mer, elle, connaissait la réponse."
      ]),
      chapter('book-1', 4, 'Les mots qu’on garde', [
        "Il y avait une lettre dans le tiroir de la grand-mère, une lettre que personne n’avait ouverte. Aminata la tenait entre ses doigts, hésitante, et Ibrahima, sur le seuil, n’osait pas entrer. Dehors, le soleil tombait sur la Médina comme une bénédiction.",
        "« Tu crois qu’on peut garder des mots pendant dix ans sans les laisser pourrir ? » murmura-t-elle. Il s’approcha, s’assit près d’elle sur le lit. « Non, » dit-il. « Mais on peut les laisser mûrir. » Et il posa sa main sur la sienne, et pour la première fois depuis son retour, Aminata n’eut pas envie de repartir."
      ])
    ]
  },
  {
    id: 'book-2', title: 'Les Héritiers du Baobab', author: 'Ousmane Fall', genre: 'Historique · Saga familiale', category: 'Historique',
    synopsis: "1960. Le pays s’éveille à l’indépendance et la famille Diop se déchire autour d’un baobab centenaire et d’un héritage que personne ne comprend. Trois générations, un serment, et les racines d’un arbre qui a tout vu.",
    rating: '4.8', reads: '96 k', likes: '17 k', cover: photos.portrait4, banner: photos.sunset, color: '#7a5a2e', badge: 'NOUVEAU',
    chapters: [
      chapter('book-2', 1, 'Le serment', [
        "Le vieux baobab se dressait au milieu de la cour, immense, patient, et le grand-père disait toujours qu’il avait été planté le jour de sa propre naissance. Personne ne le croyait vraiment, mais personne n’osait le contredire, parce qu’il y a des arbres qu’on respecte comme des anciens.",
        "En cette année 1960, alors que les drapeaux neufs claquaient au vent et que les radios crachaient des discours enflammés, la famille Diop s’était réunie sous ses branches. Moussa, l’aîné, revenait de Saint-Louis avec des idées plein la tête et une colère qu’il ne cachait plus.",
        "« Cet arbre est à tout le monde, » dit-il. « Et à personne. » Le grand-père, assis sur sa natte, souriait dans sa barbe grise. « Tu parles comme un Blanc qui a lu trop de livres, » répondit-il doucement. « L’arbre n’appartient à personne. C’est nous qui lui appartiendrons, si on sait l’écouter. »",
        "Cette nuit-là, un serment fut prononcé sous les branches. Trois enfants, trois parts d’un même secret. Et le baobab, lui, garda tout, comme il l’avait toujours fait."
      ]),
      chapter('book-2', 2, 'Saint-Louis', [
        "La ville sentait le poisson séché et l’histoire. Moussa marchait le long du fleuve, les chaussures poussiéreuses, le cœur battant d’une liberté nouvelle. À chaque coin de rue, un drapeau, un chant, un homme qui haranguait la foule.",
        "Il rentra chez son oncle avec une certitude chevillée au corps : le pays changeait, et sa famille devait changer avec lui. Mais le baobab, dans la cour lointaine, continuait de pousser à son rythme, indifférent aux hommes et à leurs urgences."
      ]),
      chapter('book-2', 3, 'Les racines', [
        "La sécheresse vint, et avec elle la faim. Les branches du baobab offrirent leur ombre, et ses fruits nourrirent les enfants. Fatou, la plus jeune, comprit ce jour-là que l’héritage n’était pas une terre ni de l’argent, mais cette capacité à durer.",
        "« Grand-père, pourquoi on ne coupe pas l’arbre pour vendre le bois ? » demanda-t-elle. Le vieux la regarda longuement. « Parce qu’un homme qui vend ses racines finit par ne plus savoir marcher. »"
      ]),
      chapter('book-2', 4, 'Ce qui reste', [
        "Les années passèrent comme les nuages au-dessus du baobab. Moussa eut des fils, Fatou des filles, et le serment se transmit de bouche en oreille, de génération en génération. L’arbre, lui, ne disait rien, mais il tenait.",
        "Un matin, la petite-fille de Fatou leva les yeux vers les branches et comprit, sans qu’on le lui explique, qu’elle faisait partie de quelque chose de plus grand qu’elle. Elle posa la main sur l’écorce rugueuse, et sentit, très loin, le battement d’un cœur ancien."
      ])
    ]
  },
  {
    id: 'book-3', title: 'Nafi, l’Audace', author: 'Fatou Camara', genre: 'Aventure · Émancipation', category: 'Aventure',
    synopsis: "Nafi n’a que dix-neuf ans et une idée folle : traverser le Sénégal à vélo pour rejoindre la mer qu’elle n’a jamais vue. Sur la route, elle croise des âmes cassées, des villages oubliés, et une version d’elle-même qu’elle ne connaissait pas encore.",
    rating: '4.7', reads: '74 k', likes: '12 k', cover: photos.portrait5, banner: photos.city, color: '#2f7d6e', badge: 'EXCLUSIF', exclusive: true,
    chapters: [
      chapter('book-3', 1, 'Le premier coup de pédale', [
        "Nafi avait économisé pendant deux ans, sou par sou, cachant ses pièces dans une boîte à biscuits sous son lit. Le matin du départ, sa mère pleura, son père se tut, et ses frères se moquèrent. Elle les embrassa tous, mit son vélo sur la route, et ne se retourna pas.",
        "La route de Rufisque était droite, poussiéreuse, bordée de baobabs et de vendeurs de mangues. Nafi pédalait avec la peur au ventre et l’excitation au cœur, et à chaque kilomètre, le monde s’ouvrait un peu plus.",
        "À midi, une vieille femme lui tendit de l’eau sans un mot. Nafi but, remercia, et comprit que la route ne serait pas solitaire : elle serait faite de tous ceux qu’elle croiserait."
      ]),
      chapter('book-3', 2, 'La panne', [
        "À mi-chemin, la chaîne sauta. Nafi, les mains noires de cambouis, maudit le vélo, le soleil, et sa propre audace. Un garçon d’une douzaine d’années s’approcha, répara tout en trois minutes, et refusa l’argent. « Ici, on s’entraide, » dit-il simplement.",
        "Elle repartit avec une leçon qu’aucun livre ne lui aurait apprise : la liberté, ce n’est pas faire cavalier seul, c’est savoir demander et donner."
      ]),
      chapter('book-3', 3, 'La mer, enfin', [
        "Quand la mer apparut à l’horizon, bleue et infinie, Nafi s’arrêta net, le souffle coupé. Elle qui n’avait jamais vu que des rues et des murs, elle pleura sans savoir pourquoi. Puis elle rit, et le vent emporta son rire au-dessus des vagues.",
        "Elle trempa ses pieds dans l’eau, et comprit que le voyage n’avait jamais eu pour but la mer. Le but, c’était elle. Celle qu’elle était devenue en chemin."
      ])
    ]
  },
  {
    id: 'book-4', title: 'Les Secrets de Dakar — Le Roman', author: 'Mariama Sy', genre: 'Mystère · Suspense', category: 'Mystère',
    synopsis: "Le roman qui a inspiré la série culte. Une enveloppe anonyme, une maison au Plateau, et Nafi qui remonte le fil d’un secret de quartier que tout le monde croyait enterré. Certains silences coûtent des vies.",
    rating: '4.9', reads: '152 k', likes: '28 k', cover: photos.portrait1, banner: photos.city2, color: '#3a4a7a', badge: 'TENDANCE', seriesId: 'series-2',
    chapters: [
      chapter('book-4', 1, "L’enveloppe", [
        "L’enveloppe était glissée sous la porte, sans timbre, sans nom, juste le prénom de Nafi tracé d’une écriture qu’elle ne reconnut pas. À l’intérieur, une photo jaunie : une maison du Plateau, une femme de dos, et une date entourée de rouge.",
        "Nafi retourna la photo. Au verso, trois mots : « Demande à ta mère. » Elle sentit le sol se dérober, parce que sa mère était morte deux ans plus tôt, et que certaines questions arrivent toujours trop tard.",
        "Dehors, Dakar s’affairait, indifférente. Nafi, elle, venait de comprendre que le quartier tout entier jouait un rôle dans une histoire dont elle ignorait être l’héroïne."
      ]),
      chapter('book-4', 2, 'La maison du Plateau', [
        "La maison existait. Nafi la trouva au bout d’une rue calme, volets clos, jardin abandonné. Une voisine, méfiante, finit par lâcher : « Cette maison, personne n’y entre depuis vingt ans. Pas depuis le drame. »",
        "Nafi insista. « Quel drame ? » La vieille femme secoua la tête et referma sa porte. Mais Nafi avait vu, dans ses yeux, la peur de quelqu’un qui en sait trop."
      ]),
      chapter('book-4', 3, 'Les noms effacés', [
        "Dans les archives poussiéreuses d’un journal, Nafi dénicha un article jauni. Un fait divers, une disparition, des noms rayés. Et au milieu, un visage qu’elle connaissait : celui de sa mère, jeune, souriante, à une époque où Nafi n’existait pas encore.",
        "Le passé, comprit-elle, n’est jamais passé. Il attend, tapi, qu’on vienne le réveiller. Et elle venait, à chaque pas, de le réveiller."
      ])
    ]
  },
  {
    id: 'book-5', title: 'Cœur de Terre', author: 'Ibrahima Dieng', genre: 'Drame · Rural', category: 'Drame',
    synopsis: "Dans un village du Sine, la terre ne ment pas. Coura, qui a tout perdu, revient cultiver le champ de son père. Entre sécheresse, dettes et amours impossibles, elle apprend que faire pousser quelque chose, c’est déjà un acte de résistance.",
    rating: '4.6', reads: '61 k', likes: '9 k', cover: photos.portrait6, banner: photos.sunset, color: '#8a6a2f',
    chapters: [
      chapter('book-5', 1, 'La terre de mon père', [
        "Coura revint au village un matin de poussière, les mains vides et le cœur lourd. La ville l’avait recrachée, usée, et il ne lui restait que ce champ, hérité d’un père qu’elle avait à peine pleuré.",
        "La terre était sèche, craquelée, ingrate. Les anciens du village ricanèrent : « Une femme seule, en ville, qui veut cultiver ? » Coura ne répondit pas. Elle s’agenouilla, prit une poignée de terre, et la laissa filer entre ses doigts comme une promesse.",
        "« Tu vas voir, » murmura-t-elle à la terre. « Tu vas voir ce qu’on fait, nous, quand on n’a plus rien à perdre. »"
      ]),
      chapter('book-5', 2, 'La première pluie', [
        "La pluie vint enfin, timide, puis franche. Coura sortit sous l’averse, le visage levé, et rit comme une enfant. Le village, derrière ses portes, l’observait sans comprendre cette joie.",
        "Au matin, les graines avaient germé. De petites pousses vertes, fragiles et têtues. Coura les regarda longtemps, et pour la première fois depuis des mois, elle crut à demain."
      ]),
      chapter('book-5', 3, 'Ce qui pousse', [
        "Le champ verdit. Les dettes restaient, l’amour de Kassim demeurait impossible, mais quelque chose, en Coura, avait changé. Elle n’était plus celle qui avait tout perdu. Elle était celle qui faisait pousser.",
        "« La terre ne ment pas, » lui dit le vieux Tidiane. « Elle rend toujours ce qu’on lui donne, au centuple, si on sait attendre. » Coura sourit. Elle avait appris, enfin, à attendre."
      ])
    ]
  },
  {
    id: 'book-6', title: 'La Griotte', author: 'Aminata Sow', genre: 'Mystère · Tradition', category: 'Mystère',
    synopsis: "On la dit sorcière, on la dit sainte. Khady, la griotte du village, connaît les histoires de tous, et le secret d’un meurtre que la nuit n’a pas su garder. Mais révéler la vérité, c’est parfois trahir ceux qu’on aime.",
    rating: '4.8', reads: '88 k', likes: '15 k', cover: photos.portrait2, banner: photos.city, color: '#5a3a6a', badge: 'NOUVEAU',
    chapters: [
      chapter('book-6', 1, 'La mémoire du village', [
        "Khady savait tout. Les mariages, les trahisons, les dettes et les amours cachées. C’était le rôle des griottes : porter la mémoire d’un peuple qui refuse d’écrire. Mais cette nuit-là, un secret trop lourd pesait sur sa langue.",
        "Un homme avait été retrouvé au pied du fromager, et le village entier jurait n’avoir rien vu. Khady, elle, avait chanté à ses funérailles, et sa voix avait tremblé sur une note que personne n’avait comprise. Personne, sauf l’assassin.",
        "« Chante, griotte, » lui souffla-t-on dans l’ombre. « Chante, et tais-toi. » Khady ferma les yeux. La vérité, elle le savait, a le chant des choses qu’on ne peut plus retenir."
      ]),
      chapter('book-6', 2, 'Le fromager', [
        "Au pied de l’arbre, la terre avait été remuée. Khady y trouva un objet, une preuve minuscule que le meurtrier avait cru faire disparaître. Elle la glissa dans son boubou, le cœur battant.",
        "Le fromager, disait-on, ne poussait que là où un serment avait été trahi. Khady regarda ses branches noueuses et comprit que le village tout entier était bâti sur un mensonge."
      ]),
      chapter('book-6', 3, 'Le chant de la vérité', [
        "Lors de la veillée, Khady chanta. Non pas l’histoire qu’on attendait, mais l’autre, la vraie, celle qui fit blêmir un homme au premier rang. La vérité tomba sur l’assemblée comme une pierre dans un puits sans fond.",
        "Après, le silence. Puis, lentement, des larmes. Khady rangea son instrument. Elle avait trahi un secret, oui, mais elle avait honoré le sien : celui de ne jamais mentir en chantant."
      ])
    ]
  }
]

export const bookCategories = ['Tout', 'Romance', 'Drame', 'Historique', 'Aventure', 'Mystère']

type Catalog = { series: Series[]; books: Book[]; categories: string[]; bookCategories: string[] }

/** Remplace le contenu de démonstration par celui publié dans le back-office. À appeler avant le premier rendu. */
export async function loadCatalog() {
  const response = await fetch('/api/catalog/')
  if (!response.ok) throw new Error(`API ${response.status}`)
  const data: Catalog = await response.json()
  if (!data.series.length || !data.books.length) throw new Error('Publiez au moins une série et un livre.')
  series.splice(0, series.length, ...data.series)
  books.splice(0, books.length, ...data.books)
  categories.splice(0, categories.length, 'Tout', ...data.categories)
  bookCategories.splice(0, bookCategories.length, 'Tout', ...data.bookCategories)
  heroSeries = series[0]
}
