from django.core.management.base import BaseCommand
from django.db import transaction

from api.models import Chapter, CoinPack, Drama, Episode, Story, SubscriptionPlan, Transaction, User

ARTWORK = {
    "poidsHeritages": "/images/poids-heritages.jpg",
    "dunesPromesses": "/images/dunes-promesses.jpg",
    "houseOfSilk": "/images/house-of-silk.jpg",
    "bloodAndGold": "/images/blood-and-gold.jpg",
    "beforeTheTide": "/images/before-the-tide.jpg",
    "midnightInDakar": "/images/midnight-in-dakar.jpg",
    "theLastVow": "/images/the-last-vow.jpg",
    "echoesOfGoree": "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1400&q=85",
    "plateauPact": "https://images.unsplash.com/photo-1489493585363-d69421e0edd3?auto=format&fit=crop&w=1400&q=85",
    "velvetHorizon": "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1400&q=85",
    "story1": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85",
    "story2": "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=85",
    "story3": "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=900&q=85",
    "story4": "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=85",
    "story5": "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=900&q=85",
    "story6": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85",
}

DRAMAS_SEED = [
    {
        "id": "le-poids-des-heritages",
        "title": "Le Poids des Héritages",
        "subtitle": "SÉRIE SÉNÉGALAISE · ORIGINAL",
        "genre": "Drame familial",
        "category": "Drame",
        "country": "Sénégal",
        "age_rating": "13+",
        "seasons_count": 2,
        "synopsis": "À Dakar, la mort du patriarche Diop révèle des secrets de famille qui menacent l’unité du clan et l’avenir de son entreprise.",
        "year": 2025,
        "rating": "4,9",
        "quality_badge": "HD",
        "cast": ["Cheikh Ndiaye", "Aïssatou Touré", "Abdoulaye Diop", "Ndèye Fatou Seck"],
        "director": "Cheikh Omar Diallo",
        "image": ARTWORK["poidsHeritages"],
        "banner": ARTWORK["poidsHeritages"],
        "badge": "Original",
        "exclusive": True,
        "trailer_duration": "1:48",
        "trailer_tagline": "À Dakar, chaque héritage porte le poids d’un serment.",
        "companion_story_id": "les-lettres-de-saint-louis",
        "episodes": [
            ("pdh-e1", 1, "Le Testament", "La famille Diop se réunit à Dakar après une annonce inattendue du patriarche.", "52 min", 52, 3120, True, 0, ARTWORK["bloodAndGold"], "Tu crois vraiment qu’on peut tout cacher à la famille encore longtemps ?"),
            ("pdh-e2", 2, "Rivalités", "La course à la succession commence, et les alliances se dessinent déjà dans l’ombre.", "51 min", 51, 3060, True, 0, ARTWORK["houseOfSilk"], "Personne dans cette maison ne signe sans connaître le prix réel."),
            ("pdh-e3", 3, "Secrets de famille", "Un secret longtemps enfoui refait surface et menace la réputation des Diop.", "53 min", 53, 3180, False, 10, ARTWORK["midnightInDakar"], "Le passé de Plateau n’a jamais vraiment quitté nos murs."),
            ("pdh-e4", 4, "Le Choix", "Face aux révélations, chacun doit prendre position, au risque de briser définitivement la famille.", "50 min", 50, 3000, False, 10, ARTWORK["beforeTheTide"], "Demain matin, le conseil saura qui porte le nom jusqu’au bout."),
            ("pdh-e5", 5, "La Maison Debout", "L’assemblée extraordinaire scelle le sort du groupe Diop face aux créanciers.", "56 min", 56, 3360, False, 10, ARTWORK["theLastVow"], "On ne cède jamais ce que nos mères ont bâti."),
        ],
    },
    {
        "id": "les-heritiers-de-dakar",
        "title": "Les Héritiers de Dakar",
        "subtitle": "SÉRIE SÉNÉGALAISE",
        "genre": "Drame familial",
        "category": "Drame",
        "country": "Sénégal",
        "age_rating": "13+",
        "seasons_count": 1,
        "synopsis": "À Dakar, la puissante famille Ndiaye voit son unité vaciller lorsque la succession du patriarche relance de vieilles rivalités.",
        "year": 2025,
        "rating": "4,9",
        "quality_badge": "HD",
        "cast": ["Cheikh Ndiaye", "Aïssatou Touré", "Abdoulaye Diop", "Ndèye Fatou Seck", "Pape Sarr"],
        "director": "Amina Mbengue",
        "image": ARTWORK["bloodAndGold"],
        "banner": ARTWORK["bloodAndGold"],
        "badge": "Original",
        "exclusive": True,
        "trailer_duration": "1:55",
        "trailer_tagline": "Entre héritage, pouvoir, amour et loyautés contrariées.",
        "episodes": [
            ("hdd-e1", 1, "Le Testament", "La famille Ndiaye se réunit à Dakar après une annonce inattendue du patriarche.", "52 min", 52, 3120, True, 0, ARTWORK["bloodAndGold"], "Ce soir, tout change pour la maison Ndiaye."),
            ("hdd-e2", 2, "Alliances fragiles", "Chacun tente de rallier des soutiens, mais les premières trahisons ne tardent pas.", "49 min", 49, 2940, True, 0, ARTWORK["houseOfSilk"], "Les promesses faites au dîner s’évaporent dès l’aube."),
            ("hdd-e3", 3, "Le prix de la loyauté", "Entre loyauté familiale et ambitions personnelles, un choix difficile s’impose.", "50 min", 50, 3000, False, 10, ARTWORK["midnightInDakar"], "Tu crois vraiment qu’on peut tout cacher à la famille encore longtemps ?"),
            ("hdd-e4", 4, "Révélations", "Un secret longtemps enfoui refait surface et menace d’éclater la famille.", "55 min", 55, 3300, False, 10, ARTWORK["theLastVow"], "Chaque nom dans ce dossier a un prix."),
        ],
    },
    {
        "id": "dunes-et-promesses",
        "title": "Dunes et promesses",
        "subtitle": "SÉLECTION DE LA RÉDACTION",
        "genre": "Fresque · Drame",
        "category": "Drame",
        "country": "Sénégal",
        "age_rating": "13+",
        "seasons_count": 1,
        "synopsis": "Une fresque familiale ambitieuse entre tradition et modernité, au cœur du Sahel.",
        "year": 2025,
        "rating": "4,8",
        "quality_badge": "HD",
        "cast": ["Fatima Zahra", "Lamine Cissé", "Binta Diallo"],
        "director": "Rokhaya Niang",
        "image": ARTWORK["dunesPromesses"],
        "banner": ARTWORK["dunesPromesses"],
        "badge": "Nouveau",
        "exclusive": True,
        "trailer_duration": "1:36",
        "trailer_tagline": "Au cœur du Sahel, nul n’oublie sa terre natale.",
        "episodes": [
            ("dep-e1", 1, "Le vent du Nord", "Awa retrouve la concession de son enfance après six ans d’absence.", "46 min", 46, 2760, True, 0, ARTWORK["dunesPromesses"], "La terre rouge garde la mémoire de chaque promesse."),
            ("dep-e2", 2, "L’oasis", "Un projet d’irrigation divise les anciens et la nouvelle génération.", "48 min", 48, 2880, True, 0, ARTWORK["beforeTheTide"], "Moderniser sans trahir les racines."),
            ("dep-e3", 3, "Le serment des dunes", "La sécheresse oblige les deux familles rivales à s’unir.", "51 min", 51, 3060, False, 10, ARTWORK["dunesPromesses"], "Quand la nuit tombe, l’horizon s’éclaire."),
            ("dep-e4", 4, "Les pluies d’août", "Les premières pluies révèlent qui est resté fidèle à la terre.", "53 min", 53, 3180, False, 10, ARTWORK["echoesOfGoree"], "Tout recommence là où le baobab veille."),
        ],
    },
    {
        "id": "la-maison-de-soie",
        "title": "La Maison de Soie",
        "subtitle": "JOTAAY ORIGINAL · SÉNÉGAL",
        "genre": "Drame · Haute couture",
        "category": "Drame",
        "country": "Sénégal",
        "age_rating": "13+",
        "seasons_count": 2,
        "synopsis": "Une styliste revient à Dakar réclamer la direction de la maison familiale et découvre un secret gardé sous clé depuis vingt ans.",
        "year": 2026,
        "rating": "4,9",
        "quality_badge": "4K HDR",
        "cast": ["Mame Diarra Ndiaye", "Ibrahima Gueye", "Ndèye Fatou Sow"],
        "director": "Marième Sylla",
        "image": ARTWORK["houseOfSilk"],
        "banner": ARTWORK["houseOfSilk"],
        "badge": "Original",
        "exclusive": True,
        "trailer_duration": "1:50",
        "trailer_tagline": "Sous les dorures des Almadies, chaque tissu cache un pacte.",
        "companion_story_id": "le-serment-du-plateau",
        "episodes": [
            ("mds-e1", 1, "L’atelier fermé", "Aminata rouvre la salle des archives après les funérailles de sa tante.", "47 min", 47, 2820, True, 0, ARTWORK["houseOfSilk"], "Cette robe n’était pas destinée à la vente."),
            ("mds-e2", 2, "Le fil d’or", "Un acheteur anonyme propose de racheter toutes les dettes de la maison.", "45 min", 45, 2700, True, 0, ARTWORK["bloodAndGold"], "Pourquoi tenir autant à un nom que vous ne portez pas ?"),
            ("mds-e3", 3, "Défilé sous tension", "À quelques heures de la présentation, la collection principale disparaît.", "49 min", 49, 2940, False, 10, ARTWORK["theLastVow"], "Le spectacle aura lieu quoi qu’il en coûte."),
            ("mds-e4", 4, "La signature cachée", "Une lettre retrouvée dans la doublure change l’ordre des héritiers.", "52 min", 52, 3120, False, 10, ARTWORK["midnightInDakar"], "La vérité porte toujours la même marque."),
        ],
    },
    {
        "id": "minuit-a-dakar",
        "title": "Minuit à Dakar",
        "subtitle": "POLAR NOCTURNE · SÉNÉGAL",
        "genre": "Thriller · Polar",
        "category": "Thriller",
        "country": "Sénégal",
        "age_rating": "16+",
        "seasons_count": 1,
        "synopsis": "Quand un armateur disparaît au large de la Corniche Ouest, une inspectrice obstinée remonte la piste jusqu’aux cercles les plus fermés du port.",
        "year": 2025,
        "rating": "4,8",
        "quality_badge": "4K HDR",
        "cast": ["Oumar Seck", "Khadija Sy", "Moussa Kane"],
        "director": "Malick Touré",
        "image": ARTWORK["midnightInDakar"],
        "banner": ARTWORK["midnightInDakar"],
        "badge": "Nouveau",
        "exclusive": True,
        "trailer_duration": "1:40",
        "trailer_tagline": "À Dakar, la nuit n’efface aucune trace.",
        "episodes": [
            ("mad-e1", 1, "Quai numéro 4", "Un cargo vide accoste à l’aube sans son commandant.", "48 min", 48, 2880, True, 0, ARTWORK["midnightInDakar"], "Les caméras du port se sont éteintes à 02h14 précises."),
            ("mad-e2", 2, "Le témoin de Ngor", "Un pêcheur accepte de parler contre protection.", "46 min", 46, 2760, True, 0, ARTWORK["beforeTheTide"], "J’ai vu deux voitures noires quitter la jetée."),
            ("mad-e3", 3, "Faux manifestes", "L’enquête remonte vers une société écran du Plateau.", "50 min", 50, 3000, False, 10, ARTWORK["theLastVow"], "Ne signez pas le classement sans suite."),
            ("mad-e4", 4, "Dernière marée", "Confrontation décisive sur la route des Almadies.", "54 min", 54, 3240, False, 10, ARTWORK["bloodAndGold"], "Il est trop tard pour faire marche arrière."),
        ],
    },
    {
        "id": "sang-de-freres",
        "title": "Sang de Frères",
        "subtitle": "THRILLER · BÉNIN",
        "genre": "Thriller · Action",
        "category": "Thriller",
        "country": "Bénin",
        "age_rating": "16+",
        "seasons_count": 2,
        "synopsis": "Au cœur d’un royaume familial du commerce à Dantokpa, une lutte de pouvoir sans merci menace les liens du sang.",
        "year": 2025,
        "rating": "4,9",
        "quality_badge": "4K HDR",
        "cast": ["Koffi Mensah", "Afiavi Hounkpati", "Sèna Adjavon"],
        "director": "Gildas Dossou",
        "image": ARTWORK["theLastVow"],
        "banner": ARTWORK["theLastVow"],
        "badge": "Original",
        "exclusive": True,
        "trailer_duration": "1:42",
        "trailer_tagline": "Deux frères, un empire, aucune pitié.",
        "episodes": [
            ("sdf-e1", 1, "Le port de Cotonou", "Un conteneur manquant déclenche une enquête interne.", "47 min", 47, 2820, True, 0, ARTWORK["theLastVow"], "La pluie n’efface pas les traces."),
            ("sdf-e2", 2, "Le conseil", "Le frère cadet remet en cause l’autorité du clan.", "49 min", 49, 2940, True, 0, ARTWORK["bloodAndGold"], "C’est moi qui tiens les comptes maintenant."),
            ("sdf-e3", 3, "Les entrepôts de Dantokpa", "Une alliance secrète fait basculer les négociations.", "51 min", 51, 3060, False, 10, ARTWORK["midnightInDakar"], "Personne ne sort gagnant d’une guerre civile."),
            ("sdf-e4", 4, "Le trône partagé", "Le face-à-face final entre les deux héritiers.", "55 min", 55, 3300, False, 10, ARTWORK["houseOfSilk"], "Il ne restera qu’une seule signature."),
        ],
    },
    {
        "id": "les-liens-de-dakar",
        "title": "Les Liens de Dakar",
        "subtitle": "SÉRIE DRAMATIQUE · SÉNÉGAL",
        "genre": "Drame · Romance",
        "category": "Romance",
        "country": "Sénégal",
        "age_rating": "13+",
        "seasons_count": 1,
        "synopsis": "Entre ambitions, secrets de famille et amours contrariés, quatre jeunes Dakarois tentent de tracer leur route dans la ville moderne.",
        "year": 2025,
        "rating": "4,8",
        "quality_badge": "HD",
        "cast": ["Mame Diarra Ndiaye", "Ibrahima Gueye", "Fatou Kiné"],
        "director": "Marième Sylla",
        "image": ARTWORK["echoesOfGoree"],
        "banner": ARTWORK["echoesOfGoree"],
        "badge": "Nouveau",
        "exclusive": False,
        "trailer_duration": "1:32",
        "trailer_tagline": "Entre ambitions et sentiments, nul n’échappe au passé.",
        "episodes": [
            ("lld-e1", 1, "Nouveaux départs", "Première confrontation au cabinet d’architecture des Almadies.", "42 min", 42, 2520, True, 0, ARTWORK["beforeTheTide"], "Certains regards ne s’oublient jamais."),
            ("lld-e2", 2, "Vérités cachées", "Une photo ancienne révèle un lien inattendu entre les deux familles.", "42 min", 42, 2520, False, 10, ARTWORK["houseOfSilk"], "Pourquoi personne ne m’a parlé de cette nuit-là ?"),
            ("lld-e3", 3, "À contre-courant", "Leur projet commun est menacé par un chantage discret.", "44 min", 44, 2640, False, 10, ARTWORK["theLastVow"], "Rien ne nous fera reculer."),
            ("lld-e4", 4, "Sur la Corniche", "Les masques tombent lors du vernissage annuel.", "45 min", 45, 2700, False, 10, ARTWORK["echoesOfGoree"], "Cette fois, je choisis sans regarder en arrière."),
        ],
    },
    {
        "id": "entre-deux-rives",
        "title": "Entre Deux Rives",
        "subtitle": "ROMANCE · CÔTE D’IVOIRE",
        "genre": "Romance",
        "category": "Romance",
        "country": "Côte d’Ivoire",
        "age_rating": "13+",
        "seasons_count": 1,
        "synopsis": "À Abidjan, deux cœurs que tout oppose tentent de bâtir une histoire durable face aux pressions sociales.",
        "year": 2025,
        "rating": "4,7",
        "quality_badge": "HD",
        "cast": ["Coumba Ba", "Moussa Kane", "Aïcha Konaté"],
        "director": "Salimata Diallo",
        "image": ARTWORK["beforeTheTide"],
        "banner": ARTWORK["beforeTheTide"],
        "badge": None,
        "exclusive": False,
        "trailer_duration": "1:28",
        "trailer_tagline": "Deux cœurs séparés par la lagune, unis par une promesse.",
        "episodes": [
            ("edr-e1", 1, "Le pont de la lagune", "Rencontre imprévue sous une pluie d’orage au Plateau.", "40 min", 40, 2400, True, 0, ARTWORK["beforeTheTide"], "Deux rives, un seul battement."),
            ("edr-e2", 2, "La promesse", "Les deux familles se rencontrent pour la première fois.", "43 min", 43, 2580, False, 10, ARTWORK["theLastVow"], "Rien n’est écrit d’avance."),
            ("edr-e3", 3, "Cocody la nuit", "Un départ à l’étranger remet tout en question.", "44 min", 44, 2640, False, 10, ARTWORK["plateauPact"], "Dis-moi simplement de rester."),
            ("edr-e4", 4, "Les deux rives", "Le choix final entre carrière et attachement.", "46 min", 46, 2760, False, 10, ARTWORK["velvetHorizon"], "La lagune relie toujours ceux qui s’aiment."),
        ],
    },
]

STORIES_SEED = [
    {
        "id": "les-lettres-de-saint-louis",
        "title": "Les Lettres de Saint-Louis",
        "author": "Aïssatou Ndiaye",
        "genre": "Roman contemporain",
        "category": "Drame",
        "total_chapters_label": 34,
        "synopsis": "À Saint-Louis, entre les rives du fleuve et les échos d’un passé colonial, Aminata retrouve une série de lettres qui bouleversent tout ce qu’elle croyait savoir sur sa famille.",
        "rating": "4,9",
        "reads": "148 k",
        "cover": ARTWORK["story3"],
        "banner": ARTWORK["beforeTheTide"],
        "badge": "Original",
        "exclusive": True,
        "drama_id": "le-poids-des-heritages",
        "chapters": [
            (1, "Le retour au fleuve", True, "La porte céda dans un soupir, et une bouffée d’air frais s’échappa dans le couloir.", [
                "La porte céda dans un soupir, et une bouffée d’air frais, imprégnée d’une légère odeur de linge ancien, s’échappa dans le couloir. Aminata resta un instant sur le seuil.",
                "Près de la fenêtre, un bureau en bois sombre était couvert de carnets, soigneusement empilés. Une écriture fine et régulière courait sur la page, datée de plus de vingt ans.",
                "Dehors, le vent se leva, faisant bruisser les feuilles des filaos le long du quai. Aminata referma le carnet avec précaution.",
            ]),
            (2, "Une boîte de lettres oubliée", True, "Sous le plancher de la galerie nord dormait un coffret fermé par un ruban doré.", [
                "Sous le plancher de la galerie nord dormait un coffret fermé par un ruban doré décoloré par le sel du fleuve.",
                "Aminata posa les feuillets sur la table de cèdre. À travers ces lignes écrites à l’encre violette surgissait la voix jeune de sa grand-mère.",
            ]),
            (3, "Le nom de ma grand-mère", True, "Une signature au bas du quatrième feuillet révélait un nom inconnu.", [
                "Au bas de la quatrième page figurait un nom rayé puis réécrit deux fois. La main qui l’avait tracé hésitait entre le devoir et la liberté.",
                "Dehors, les pirogues glissaient sur le bras du fleuve Sénégal sous une lumière dorée.",
            ]),
            (4, "Saint-Louis, toujours", False, "Le pont Faidherbe vibrait sous les pas du matin tandis que le passé rejoignait le présent.", [
                "Le pont Faidherbe vibrait sous les pas du matin. Aminata comprit que certaines lettres ne sont jamais destinées à être brûlées.",
                "Dans l’ancien immeuble face au fleuve, un vieux registre confirma l’existence d’une seconde branche de la famille.",
            ]),
            (5, "Les silences de la maison", False, "Dans l’ancien salon donnant sur la langue de Barbarie, chaque mur gardait l’écho d’un adieu.", [
                "La brume montait de l’océan, effaçant la frontière entre les quais et le ciel.",
                "Ce soir-là, pour la première fois, la maison ne semblait plus vide.",
            ]),
        ],
    },
    {
        "id": "carnets-de-lagos",
        "title": "Carnets de Lagos",
        "author": "Fatou Cissé",
        "genre": "Chronique · Feuilleton",
        "category": "Romance",
        "total_chapters_label": 25,
        "synopsis": "Journal d’une styliste dakaroise partie lancer sa première collection entre Victoria Island et le Plateau.",
        "rating": "4,8",
        "reads": "112 k",
        "cover": ARTWORK["story1"],
        "banner": ARTWORK["houseOfSilk"],
        "badge": "Feuilleton",
        "exclusive": False,
        "drama_id": None,
        "chapters": [
            (1, "Arrivée sur l’île", True, "Première nuit face à la lagune éclairée.", ["Lagos ne dort jamais, et mes carnets non plus.", "Demain à neuf heures, je présente mes croquis devant la maison de couture."]),
            (2, "Atelier 14", True, "Des tissus indigo arrivent par bateau de Saint-Louis.", ["Chaque motif raconte une traversée."]),
            (3, "Le défilé", True, "Dix minutes avant l’ouverture des portes.", ["Sous les projecteurs, le trac laisse place à la grâce."]),
            (4, "Minuit à Ikoyi", False, "Une proposition inattendue change l’avenir de la maison.", ["Signer pour trois ans à Lagos ou rentrer à Dakar reprendre l’atelier familial."]),
            (5, "La dernière page du carnet", False, "Un billet d’avion ouvert sur le bureau.", ["Certaines villes vous retiennent par ce que vous y devenez."]),
        ],
    },
    {
        "id": "saison-a-abidjan",
        "title": "Saison à Abidjan",
        "author": "Moustapha Diop",
        "genre": "Drame · Contemporain",
        "category": "Drame",
        "total_chapters_label": 18,
        "synopsis": "Entre Cocody et le Plateau, un jeune architecte découvre que son premier grand chantier cache une bataille d’influence.",
        "rating": "4,7",
        "reads": "89 k",
        "cover": ARTWORK["story2"],
        "banner": ARTWORK["plateauPact"],
        "badge": "Nouveau",
        "exclusive": False,
        "drama_id": None,
        "chapters": [
            (1, "Les tours de verre", True, "Le soleil reflété sur la lagune Ébrié.", ["Chaque plan dessiné porte un compromis invisible."]),
            (2, "Le dossier manquant", True, "Une signature manque sur l’acte foncier.", ["La nuit tombe sur Cocody."]),
            (3, "Sous l’orage", True, "Révélations au huitième étage.", ["Rien n’est laissé au hasard dans cette ville."]),
            (4, "La ligne d’horizon", False, "Choisir entre le silence et l’intégrité.", ["Il posa les plans sur la table du conseil, face à son mentor."]),
        ],
    },
    {
        "id": "un-ete-a-lome",
        "title": "Un été à Lomé",
        "author": "Khadija Sy",
        "genre": "Romance · Littéraire",
        "category": "Romance",
        "total_chapters_label": 20,
        "synopsis": "Un été le long du boulevard de la Marina où deux anciens amis de faculté se retrouvent dix ans plus tard.",
        "rating": "4,8",
        "reads": "94 k",
        "cover": ARTWORK["story4"],
        "banner": ARTWORK["beforeTheTide"],
        "badge": "Feuilleton",
        "exclusive": False,
        "drama_id": None,
        "chapters": [
            (1, "Le boulevard du littoral", True, "La brise salée ramène les souvenirs d’été.", ["Dix ans passent vite sur le sable chaud."]),
            (2, "Le vieux cinéma", True, "Une projection en plein air ravive les promesses.", ["Les lumières s’éteignent et les deux mains se frôlent."]),
            (3, "Les heures calmes", True, "Un café pris au lever du soleil.", ["Ils avaient passé une décennie à parler d’autres choses."]),
            (4, "Dernier soir", False, "Avant le vol du dimanche matin.", ["Certains mots ne peuvent plus attendre."]),
        ],
    },
    {
        "id": "le-serment-du-plateau",
        "title": "Le Serment du Plateau",
        "author": "Cheikh Tidiane Mbaye",
        "genre": "Drame · Roman compagnon",
        "category": "Drame",
        "total_chapters_label": 22,
        "synopsis": "L’histoire parallèle de La Maison de Soie : les vingt années qui ont précédé le retour d’Aminata.",
        "rating": "4,9",
        "reads": "104 k",
        "cover": ARTWORK["story5"],
        "banner": ARTWORK["bloodAndGold"],
        "badge": "Original",
        "exclusive": True,
        "drama_id": "la-maison-de-soie",
        "chapters": [
            (1, "L’hiver 2004", True, "Avant les lumières des Almadies, tout a commencé rue Carnot.", ["Nous n’avions que trois machines à coudre."]),
            (2, "La clause secrète", True, "Une signature apposée tard dans la nuit.", ["Ce soir-là, pour sauver l’atelier, nous avons promis le silence."]),
            (3, "L’envoi vers Paris", True, "Une caisse scellée quitte le port.", ["Dix ans plus tard, la même étoffe réapparaît sous un autre nom."]),
            (4, "Le retour de la nièce", False, "Les clés changent de main.", ["Aminata ouvrait enfin la porte que j’avais gardée fermée."]),
        ],
    },
    {
        "id": "les-nuits-de-goree",
        "title": "Les Nuits de Gorée",
        "author": "Mariama Bâ-Sall",
        "genre": "Historique · Romance",
        "category": "Romance",
        "total_chapters_label": 16,
        "synopsis": "Sur l’île face à Dakar, une restauratrice d’archives musicales retrouve la trace d’une correspondance perdue.",
        "rating": "4,8",
        "reads": "76 k",
        "cover": ARTWORK["story6"],
        "banner": ARTWORK["echoesOfGoree"],
        "badge": "Nouveau",
        "exclusive": False,
        "drama_id": None,
        "chapters": [
            (1, "La dernière chaloupe", True, "Le soleil s’effondre derrière le cap Manuel.", ["Sur le quai, les voix baissent dès que le dernier bateau s’éloigne."]),
            (2, "La bande magnétique", True, "Une voix enregistrée en 1974.", ["Entre deux grésillements surgit une mélodie inachevée."]),
            (3, "La maison rose", True, "Sous la véranda, les fenêtres donnent sur le large.", ["Chaque note manquante rapprochait Awa de celui qui avait quitté l’île."]),
            (4, "L’accord final", False, "La restitution devant les habitants de l’île.", ["La musique retrouve enfin son nom."]),
        ],
    },
]

COIN_PACKS_SEED = [
    {"id": "pack-starter", "coins": 20, "bonus": None, "price": 500, "label": "Découverte", "popular": False, "display_order": 1},
    {"id": "pack-popular", "coins": 50, "bonus": "+10 offerts", "price": 1000, "label": "Populaire", "popular": True, "display_order": 2},
    {"id": "pack-cinema", "coins": 120, "bonus": "+25 offerts", "price": 2000, "label": "Cinéphile", "popular": False, "display_order": 3},
    {"id": "pack-patron", "coins": 350, "bonus": "+80 offerts", "price": 5000, "label": "Mécène JOTAAY", "popular": False, "display_order": 4},
]

PLANS_SEED = [
    {
        "id": "monthly",
        "name": "Accès mensuel",
        "price": 3000,
        "period": "mois",
        "duration_days": 30,
        "bonus_coins": 0,
        "badge": "RECOMMANDÉ",
        "savings": None,
        "perks": [
            "Accès illimité à toutes les séries vidéo et fictions écrites pendant 1 mois",
            "De nouveaux épisodes et chapitres chaque semaine",
            "Streaming HD et liseuse papier ivoire sur tous vos appareils",
            "Paiement instantané via Wave ou Orange Money",
        ],
        "display_order": 1,
    },
    {
        "id": "annual",
        "name": "Accès annuel",
        "price": 28000,
        "period": "an",
        "duration_days": 365,
        "bonus_coins": 50,
        "badge": None,
        "savings": "−22 %",
        "perks": [
            "12 mois d’accès illimité à tout le catalogue vidéo & écriture",
            "50 crédits offerts sur votre portefeuille",
            "Accès prioritaire aux avant-premières JOTAAY",
        ],
        "display_order": 2,
    },
]


class Command(BaseCommand):
    help = "Peuple la base de données Jotaay avec le catalogue initial (séries, histoires, packs, plans et compte démo)."

    @transaction.atomic
    def handle(self, *args, **options):
        for idx, item in enumerate(DRAMAS_SEED, start=1):
            episodes = item["episodes"]
            defaults = {k: v for k, v in item.items() if k not in ("id", "episodes")}
            defaults["display_order"] = idx
            drama, _ = Drama.objects.update_or_create(id=item["id"], defaults=defaults)
            for ep_id, num, title, syn, dur, dur_m, dur_s, free, price, img, cue in episodes:
                Episode.objects.update_or_create(
                    id=ep_id,
                    defaults={
                        "drama": drama,
                        "season_number": 1,
                        "number": num,
                        "title": title,
                        "synopsis": syn,
                        "duration": dur,
                        "duration_minutes": dur_m,
                        "duration_seconds": dur_s,
                        "free": free,
                        "price": price,
                        "image": img,
                        "preview_cue": cue,
                        "stream_url": f"https://stream.jotaay.sn/hls/{drama.id}/{ep_id}/master.m3u8",
                    },
                )

        for idx, item in enumerate(STORIES_SEED, start=1):
            chapters = item["chapters"]
            drama_ref = Drama.objects.filter(id=item["drama_id"]).first() if item["drama_id"] else None
            defaults = {
                "title": item["title"],
                "author": item["author"],
                "genre": item["genre"],
                "category": item["category"],
                "total_chapters_label": item["total_chapters_label"],
                "synopsis": item["synopsis"],
                "rating": item["rating"],
                "reads": item["reads"],
                "cover": item["cover"],
                "banner": item["banner"],
                "accent": "#d4af37",
                "badge": item["badge"],
                "exclusive": item["exclusive"],
                "drama": drama_ref,
                "display_order": idx,
            }
            story, _ = Story.objects.update_or_create(id=item["id"], defaults=defaults)
            for num, title, free, preview_line, content in chapters:
                Chapter.objects.update_or_create(
                    id=f"{story.id}-c{num}",
                    defaults={
                        "story": story,
                        "number": num,
                        "title": title,
                        "free": free,
                        "price": 0 if free else 10,
                        "minutes": 12 + (num % 5),
                        "preview_line": preview_line,
                        "content": content,
                    },
                )

        for pack in COIN_PACKS_SEED:
            CoinPack.objects.update_or_create(id=pack["id"], defaults={k: v for k, v in pack.items() if k != "id"})

        for plan in PLANS_SEED:
            SubscriptionPlan.objects.update_or_create(id=plan["id"], defaults={k: v for k, v in plan.items() if k != "id"})

        demo_user, created = User.objects.get_or_create(
            email="aissatou.kone@jotaay.sn",
            defaults={
                "full_name": "Aïssatou Koné",
                "phone": "+221 77 123 45 67",
                "city": "Dakar",
                "coins": 20,
            },
        )
        if created:
            demo_user.set_password("Jotaay2025!")
            demo_user.save()
            Transaction.objects.create(
                user=demo_user,
                title="Crédits de bienvenue",
                detail="Offert à la création du compte JOTAAY",
                amount_label="+20 crédits",
                kind="credit",
                provider="wallet",
            )

        admin_user, admin_created = User.objects.get_or_create(
            email="admin@jotaay.sn",
            defaults={
                "full_name": "Admin Jotaay",
                "phone": "+221 77 000 00 01",
                "city": "Dakar",
                "coins": 100,
                "is_staff": True,
                "is_superuser": True,
            },
        )
        if admin_created:
            admin_user.set_password("AdminJotaay2025!")
            admin_user.save()

        self.stdout.write(
            self.style.SUCCESS(
                f"Catalogue Jotaay initialisé : {Drama.objects.count()} séries, "
                f"{Episode.objects.count()} épisodes, {Story.objects.count()} histoires, "
                f"{Chapter.objects.count()} chapitres."
            )
        )
