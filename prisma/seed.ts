import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Client Prisma autonome : ce script tourne hors du runtime Next.js (via
// tsx), donc il ne réutilise pas src/lib/prisma.ts, qui importe
// "server-only" et le cache de dev propre à Next.
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Données de démonstration — pas le catalogue réel du client. Couvre le
// livrable "intégration de 20 produits ... de test" (cahier des charges,
// section 9) et sert à tester le parcours d'achat de bout en bout.

type ProductSeed = {
  slug: string;
  name: string;
  description: string;
  priceCfa: number;
  stock: number;
  author?: string;
  imageUrl?: string;
};

type CategorySeed = {
  slug: string;
  name: string;
  order: number;
  products: ProductSeed[];
};

const LIBRAIRIE: CategorySeed[] = [
  {
    slug: "astrologie",
    name: "Astrologie",
    order: 1,
    products: [
      {
        slug: "morin-remarques-astrologiques",
        name: "Remarques astrologiques",
        description: "Le classique de l'astrologie de Jean-Baptiste Morin.",
        priceCfa: 8000,
        stock: 5,
        author: "Jean-Baptiste Morin",
        imageUrl: "/couvertures/livre-10.jpg",
      },
      {
        slug: "theme-astral-guide-pratique",
        name: "Le thème astral, guide pratique",
        description:
          "Initiation à la lecture du thème astral : maisons, planètes et aspects.",
        priceCfa: 6500,
        stock: 12,
        author: "A. Dossou",
      },
      {
        slug: "cycles-lunaires-et-vie-quotidienne",
        name: "Cycles lunaires et vie quotidienne",
        description:
          "Comprendre les phases de la lune et les intégrer à son quotidien.",
        priceCfa: 5000,
        stock: 9,
        author: "A. Dossou",
      },
    ],
  },
  {
    slug: "kabbale",
    name: "Kabbale",
    order: 2,
    products: [
      {
        slug: "kabaleb-cle-nouvelle-dimension",
        name: "La clé d'une nouvelle dimension",
        description: "Un enseignement de la Kabbale pour ouvrir une nouvelle dimension de conscience.",
        priceCfa: 6500,
        stock: 10,
        author: "Kabaleb",
        imageUrl: "/couvertures/livre-02.jpg",
      },
      {
        slug: "halevy-pensee-hebraique",
        name: "La pensée hébraïque",
        description: "Introduction à la pensée hébraïque et à sa vision du monde.",
        priceCfa: 7000,
        stock: 8,
        author: "Marc Halévy",
        imageUrl: "/couvertures/livre-03.jpg",
      },
      {
        slug: "kabaleb-lumiere-evangiles",
        name: "La lumière des Évangiles",
        description: "Lecture kabbalistique des Évangiles.",
        priceCfa: 6500,
        stock: 10,
        author: "Kabaleb",
        imageUrl: "/couvertures/livre-05.jpg",
      },
      {
        slug: "kuassi-ain-soph",
        name: "Aïn Soph",
        description: "Étude de l'Aïn Soph, l'infini divin dans la tradition kabbalistique.",
        priceCfa: 6000,
        stock: 12,
        author: "Sylvain Kuassi",
        imageUrl: "/couvertures/livre-08.jpg",
      },
      {
        slug: "kuassi-invocations-merkabas",
        name: "Invocations des Merkabas",
        description: "Invocations et travail spirituel avec les Merkabas.",
        priceCfa: 6000,
        stock: 10,
        author: "Sylvain Kuassi",
        imageUrl: "/couvertures/livre-13.jpg",
      },
      {
        slug: "berg-pouvoir-aleph-beth-t2",
        name: "Le pouvoir de l'Aleph-Beth — tome 2",
        description: "L'énergie des lettres hébraïques, tome 2.",
        priceCfa: 7500,
        stock: 7,
        author: "Philip Berg",
        imageUrl: "/couvertures/livre-17.jpg",
      },
      {
        slug: "berg-premiers-pas-kabbale-t3",
        name: "Les premiers pas dans la Kabbale — tome 3",
        description: "Initiation à la Kabbale, tome 3.",
        priceCfa: 7500,
        stock: 7,
        author: "Philip Berg",
        imageUrl: "/couvertures/livre-20.jpg",
      },
      {
        slug: "arbre-de-vie-initiation",
        name: "L'arbre de vie, initiation",
        description:
          "Découverte des dix sephiroth et des sentiers de l'arbre de vie.",
        priceCfa: 8000,
        stock: 10,
        author: "F. Houinsou",
      },
      {
        slug: "kabbale-pratique-manuel",
        name: "Manuel de kabbale pratique",
        description:
          "Exercices et applications concrètes de la kabbale au quotidien.",
        priceCfa: 9500,
        stock: 7,
        author: "F. Houinsou",
      },
    ],
  },
  {
    slug: "numerologie",
    name: "Numérologie",
    order: 3,
    products: [
      {
        slug: "nombres-et-destinee",
        name: "Les nombres et la destinée",
        description:
          "Calculer et interpréter son chemin de vie et ses cycles personnels.",
        priceCfa: 5500,
        stock: 14,
        author: "N. Agbessi",
      },
      {
        slug: "numerologie-kabbalistique",
        name: "Numérologie kabbalistique",
        description:
          "La guematria et la symbolique des nombres dans la tradition hébraïque.",
        priceCfa: 7000,
        stock: 8,
        author: "N. Agbessi",
      },
    ],
  },
  {
    slug: "angeologie",
    name: "Angéologie",
    order: 4,
    products: [
      {
        slug: "les-72-anges-de-la-kabbale",
        name: "Les 72 anges de la kabbale",
        description:
          "Présentation des 72 anges, de leurs attributs et de leurs invocations.",
        priceCfa: 9000,
        stock: 9,
        author: "A. Dossou",
      },
      {
        slug: "communiquer-avec-son-ange-gardien",
        name: "Communiquer avec son ange gardien",
        description:
          "Méthodes de méditation et de prière pour entrer en relation avec son ange.",
        priceCfa: 6000,
        stock: 11,
        author: "A. Dossou",
      },
    ],
  },
  {
    slug: "tarot-divination",
    name: "Tarot & Divination",
    order: 5,
    products: [
      {
        slug: "tarot-de-marseille-apprentissage",
        name: "Apprendre le tarot de Marseille",
        description:
          "Méthode complète d'interprétation des 78 lames, avec exemples de tirages.",
        priceCfa: 6500,
        stock: 13,
        author: "F. Houinsou",
      },
      {
        slug: "art-de-la-divination",
        name: "L'art de la divination",
        description:
          "Panorama des arts divinatoires : tarot, géomancie, radiesthésie.",
        priceCfa: 5800,
        stock: 10,
        author: "F. Houinsou",
      },
    ],
  },
  {
    slug: "philosophie-esoterique",
    name: "Philosophie ésotérique",
    order: 7,
    products: [
      {
        slug: "grands-courants-esoteriques",
        name: "Les grands courants ésotériques",
        description:
          "Panorama des courants de la pensée ésotérique occidentale.",
        priceCfa: 7500,
        stock: 10,
        author: "F. Houinsou",
      },
      {
        slug: "hermetisme-textes-et-tradition",
        name: "L'hermétisme, textes et tradition",
        description:
          "Le Corpus Hermeticum et son influence sur la pensée occidentale.",
        priceCfa: 8000,
        stock: 8,
        author: "F. Houinsou",
      },
    ],
  },
  {
    slug: "rites-prieres-invocations",
    name: "Rites, prières & invocations",
    order: 8,
    products: [
      {
        slug: "kabaleb-prieres-forces-mal",
        name: "Prières contre les forces du mal",
        description: "Prières de protection contre les forces du mal.",
        priceCfa: 5000,
        stock: 12,
        author: "Kabaleb",
        imageUrl: "/couvertures/livre-12.jpg",
      },
      {
        slug: "livre-des-prieres-de-protection",
        name: "Le livre des prières de protection",
        description:
          "Recueil de prières et invocations pour la protection quotidienne.",
        priceCfa: 5500,
        stock: 15,
        author: "A. Dossou",
      },
      {
        slug: "rites-traditionnels-et-pratiques",
        name: "Rites traditionnels et pratiques",
        description:
          "Présentation des grands rites et de leur déroulement.",
        priceCfa: 6800,
        stock: 9,
        author: "A. Dossou",
      },
    ],
  },
  {
    slug: "evangile",
    name: "Évangile",
    order: 9,
    products: [
      {
        slug: "evangile-et-tradition-esoterique",
        name: "L'Évangile et la tradition ésotérique",
        description:
          "Lecture ésotérique des textes évangéliques.",
        priceCfa: 6000,
        stock: 12,
        author: "N. Agbessi",
      },
      {
        slug: "paroles-du-christ-commentees",
        name: "Les paroles du Christ commentées",
        description:
          "Commentaires spirituels des paroles du Christ.",
        priceCfa: 5200,
        stock: 11,
        author: "N. Agbessi",
      },
    ],
  },
  {
    slug: "developpement-personnel",
    name: "Développement personnel",
    order: 10,
    products: [
      {
        slug: "discipline-interieure-et-reussite",
        name: "Discipline intérieure et réussite",
        description:
          "Méthode de travail sur soi pour atteindre ses objectifs.",
        priceCfa: 4500,
        stock: 16,
        author: "N. Agbessi",
      },
      {
        slug: "confiance-en-soi-au-quotidien",
        name: "La confiance en soi au quotidien",
        description:
          "Exercices pratiques pour développer sa confiance en soi.",
        priceCfa: 4200,
        stock: 14,
        author: "N. Agbessi",
      },
    ],
  },
  {
    slug: "rituels-magie",
    name: "Rituels & Magie",
    order: 6,
    products: [
      {
        slug: "bersez-poudres-encens-magiques",
        name: "Les poudres et encens magiques",
        description: "Recettes et usages des poudres et encens rituels.",
        priceCfa: 5000,
        stock: 12,
        author: "Jacques Bersez",
        imageUrl: "/couvertures/livre-01.jpg",
      },
      {
        slug: "estissac-herbes-poudres-magiques",
        name: "Herbes et poudres magiques",
        description: "Guide pratique des herbes et poudres utilisées en magie.",
        priceCfa: 5000,
        stock: 10,
        author: "Mikhaël Estissac",
        imageUrl: "/couvertures/livre-14.jpg",
      },
      {
        slug: "grand-livre-des-rituels-de-protection",
        name: "Grand livre des rituels de protection",
        description: "Recueil de rituels de protection et de purification.",
        priceCfa: 7000,
        stock: 8,
        author: "F. Houinsou",
      },
      {
        slug: "magie-des-elements",
        name: "Magie des éléments",
        description: "Travailler avec la terre, l'eau, l'air et le feu.",
        priceCfa: 6000,
        stock: 11,
        author: "F. Houinsou",
      },
    ],
  },
  {
    slug: "spiritualite",
    name: "Spiritualité",
    order: 11,
    products: [
      {
        slug: "amoussou-afrique-combat",
        name: "Afrique combat",
        description: "Essai sur le combat spirituel et le destin de l'Afrique.",
        priceCfa: 5000,
        stock: 10,
        author: "Bruno Amoussou",
        imageUrl: "/couvertures/livre-04.jpg",
      },
      {
        slug: "kahn-xxie-siecle",
        name: "XXIe siècle",
        description: "Réflexions spirituelles pour le XXIe siècle.",
        priceCfa: 5500,
        stock: 9,
        author: "Olivier Kahn",
        imageUrl: "/couvertures/livre-06.jpg",
      },
      {
        slug: "koffi-aza-sedegbedo",
        name: "Sedegbedo",
        description: "Enseignement spirituel africain.",
        priceCfa: 5000,
        stock: 10,
        author: "Koffi Aza",
        imageUrl: "/couvertures/livre-07.jpg",
      },
      {
        slug: "malenfant-lois-divines",
        name: "Les lois divines",
        description: "Comprendre et appliquer les lois divines au quotidien.",
        priceCfa: 5500,
        stock: 10,
        author: "Karine Malenfant",
        imageUrl: "/couvertures/livre-09.jpg",
      },
      {
        slug: "lombardo-alchimie-richesse",
        name: "L'alchimie de la richesse",
        description: "Les principes alchimiques appliqués à la prospérité.",
        priceCfa: 6000,
        stock: 8,
        author: "Simon Lombardo",
        imageUrl: "/couvertures/livre-11.jpg",
      },
      {
        slug: "bancourt-livre-des-morts",
        name: "Le livre des morts",
        description: "Étude du livre des morts et du voyage de l'âme.",
        priceCfa: 6000,
        stock: 8,
        author: "Pascal Bancourt",
        imageUrl: "/couvertures/livre-15.jpg",
      },
      {
        slug: "walsch-conversations-avec-dieu",
        name: "Conversations avec Dieu",
        description: "Le best-seller spirituel de Neale Donald Walsch.",
        priceCfa: 7000,
        stock: 6,
        author: "Neale Donald Walsch",
        imageUrl: "/couvertures/livre-16.jpg",
      },
      {
        slug: "brunton-realite-interieure",
        name: "La réalité intérieure",
        description: "La quête de la réalité intérieure selon Paul Brunton.",
        priceCfa: 6500,
        stock: 7,
        author: "Paul Brunton",
        imageUrl: "/couvertures/livre-19.jpg",
      },
    ],
  },
  {
    slug: "textes-sacres",
    name: "Textes sacrés",
    order: 12,
    products: [
      {
        slug: "le-saint-coran",
        name: "Le Saint Coran",
        description: "Édition française du Saint Coran.",
        priceCfa: 7000,
        stock: 8,
        imageUrl: "/couvertures/livre-18.jpg",
      },
    ],
  },
];

const DIETETIQUE: CategorySeed[] = [
  {
    slug: "potions",
    name: "Potions",
    order: 1,
    products: [
      {
        slug: "potion-de-protection",
        name: "Potion de protection",
        description:
          "Préparation traditionnelle à base de plantes pour la protection spirituelle.",
        priceCfa: 4500,
        stock: 15,
      },
      {
        slug: "potion-de-purification",
        name: "Potion de purification",
        description:
          "Potion rituelle de purification personnelle et de l'habitat.",
        priceCfa: 4000,
        stock: 18,
      },
    ],
  },
  {
    slug: "parfums-rituels",
    name: "Parfums rituels",
    order: 2,
    products: [
      {
        slug: "parfum-dattraction",
        name: "Parfum d'attraction",
        description:
          "Parfum rituel composé pour favoriser l'attraction et la sympathie.",
        priceCfa: 5000,
        stock: 12,
      },
      {
        slug: "parfum-de-prosperite",
        name: "Parfum de prospérité",
        description:
          "Parfum rituel aux essences traditionnelles de prospérité.",
        priceCfa: 5500,
        stock: 10,
      },
    ],
  },
  {
    slug: "lotions",
    name: "Lotions",
    order: 3,
    products: [
      {
        slug: "lotion-de-purification",
        name: "Lotion de purification",
        description:
          "Lotion corporelle rituelle pour les purifications quotidiennes.",
        priceCfa: 3500,
        stock: 20,
      },
      {
        slug: "lotion-de-chance",
        name: "Lotion de chance",
        description:
          "Lotion traditionnelle préparée pour attirer la chance.",
        priceCfa: 3800,
        stock: 16,
      },
    ],
  },
  {
    slug: "huiles-essentielles",
    name: "Huiles essentielles",
    order: 4,
    products: [
      {
        slug: "huile-essentielle-de-lavande",
        name: "Huile essentielle de lavande (10ml)",
        description:
          "Huile essentielle pure de lavande, apaisement et purification.",
        priceCfa: 3000,
        stock: 25,
      },
      {
        slug: "huile-essentielle-dylang-ylang",
        name: "Huile essentielle d'ylang-ylang (10ml)",
        description:
          "Huile essentielle d'ylang-ylang, harmonie et attraction.",
        priceCfa: 3500,
        stock: 20,
      },
    ],
  },
  {
    slug: "savons",
    name: "Savons",
    order: 5,
    products: [
      {
        slug: "savon-de-purification",
        name: "Savon de purification",
        description:
          "Savon traditionnel de purification corporelle et spirituelle.",
        priceCfa: 2500,
        stock: 22,
      },
      {
        slug: "savon-de-chance",
        name: "Savon de chance",
        description:
          "Savon rituel préparé pour attirer la chance et les bonnes opportunités.",
        priceCfa: 2800,
        stock: 18,
      },
    ],
  },
  {
    slug: "bains-rituels",
    name: "Bains rituels",
    order: 6,
    products: [
      {
        slug: "bain-de-desenvoutement",
        name: "Bain de désenvoûtement (sachet)",
        description:
          "Préparation de plantes pour bain rituel de désenvoûtement.",
        priceCfa: 3500,
        stock: 15,
      },
      {
        slug: "bain-de-prosperite",
        name: "Bain de prospérité (sachet)",
        description:
          "Mélange rituel pour bain de prospérité et d'abondance.",
        priceCfa: 3500,
        stock: 15,
      },
    ],
  },
  {
    slug: "sels",
    name: "Sels",
    order: 7,
    products: [
      {
        slug: "sel-de-protection-250g",
        name: "Sel de protection (250g)",
        description:
          "Sel rituel de protection pour la maison et le corps.",
        priceCfa: 1500,
        stock: 30,
      },
      {
        slug: "sel-de-purification-250g",
        name: "Sel de purification (250g)",
        description:
          "Sel de purification pour bains et nettoyage des lieux.",
        priceCfa: 1500,
        stock: 30,
      },
    ],
  },
  {
    slug: "herbes-plantes",
    name: "Herbes & Plantes",
    order: 6,
    products: [
      {
        slug: "herbes-de-protection-melange",
        name: "Mélange d'herbes de protection (50g)",
        description:
          "Mélange traditionnel de plantes de protection séchées.",
        priceCfa: 2000,
        stock: 28,
      },
      {
        slug: "herbes-de-prosperite-melange",
        name: "Mélange d'herbes de prospérité (50g)",
        description:
          "Plantes séchées sélectionnées pour les rituels de prospérité.",
        priceCfa: 2000,
        stock: 26,
      },
    ],
  },
];

const FOURNITURES: CategorySeed[] = [
  {
    slug: "bougies",
    name: "Bougies",
    order: 1,
    products: [
      {
        slug: "bougie-rituelle-doree",
        name: "Bougie rituelle dorée",
        description: "Bougie de cire naturelle pour rituels de prospérité.",
        priceCfa: 2500,
        stock: 30,
      },
      {
        slug: "bougie-rituelle-violette",
        name: "Bougie rituelle violette",
        description: "Bougie de cire naturelle pour rituels spirituels.",
        priceCfa: 2500,
        stock: 30,
      },
    ],
  },
  {
    slug: "encens",
    name: "Encens",
    order: 5,
    products: [
      {
        slug: "encens-sauge-blanche",
        name: "Encens sauge blanche",
        description: "Bâtonnets d'encens pour purification de l'espace.",
        priceCfa: 1800,
        stock: 40,
      },
      {
        slug: "encens-oliban-en-grains",
        name: "Encens oliban en grains (100g)",
        description:
          "Résine d'oliban pure pour fumigations rituelles.",
        priceCfa: 2500,
        stock: 30,
      },
    ],
  },
  {
    slug: "pierres-cristaux",
    name: "Pierres & objets rituels",
    order: 3,
    products: [
      {
        slug: "amethyste-brute",
        name: "Améthyste brute",
        description: "Pierre brute d'améthyste, pièce unique.",
        priceCfa: 4000,
        stock: 18,
      },
      {
        slug: "quartz-rose-poli",
        name: "Quartz rose poli",
        description: "Galet de quartz rose poli, format de poche.",
        priceCfa: 3000,
        stock: 25,
      },
    ],
  },
  {
    slug: "cahiers-rituels",
    name: "Cahiers rituels",
    order: 1,
    products: [
      {
        slug: "cahier-rituel-a5-couverture-cuir",
        name: "Cahier rituel A5, couverture cuir",
        description: "Cahier relié, couverture synthétique façon cuir.",
        priceCfa: 3500,
        stock: 16,
      },
      {
        slug: "cahier-rituel-a5-pages-lignees",
        name: "Cahier rituel A5, pages lignées",
        description: "Cahier souple, 120 pages lignées.",
        priceCfa: 2000,
        stock: 24,
      },
    ],
  },
  {
    slug: "grimoires-vierges",
    name: "Grimoires vierges",
    order: 2,
    products: [
      {
        slug: "grimoire-vierge-grand-format",
        name: "Grimoire vierge, grand format",
        description: "Grand carnet relié à pages blanches, 200 pages.",
        priceCfa: 5000,
        stock: 9,
      },
      {
        slug: "grimoire-vierge-format-poche",
        name: "Grimoire vierge, format poche",
        description: "Carnet de poche à pages blanches, 100 pages.",
        priceCfa: 2500,
        stock: 20,
      },
    ],
  },
  {
    slug: "stylos-speciaux",
    name: "Stylos spéciaux",
    order: 3,
    products: [
      {
        slug: "stylo-plume-encre-doree",
        name: "Stylo plume, encre dorée",
        description: "Stylo plume avec cartouche d'encre dorée.",
        priceCfa: 3000,
        stock: 15,
      },
      {
        slug: "stylo-bille-edition-griffon",
        name: "Stylo bille édition Griffon",
        description: "Stylo bille gravé au logo de la librairie.",
        priceCfa: 1500,
        stock: 30,
      },
    ],
  },
  {
    slug: "carnets-intentions",
    name: "Carnets d'intentions",
    order: 4,
    products: [
      {
        slug: "carnet-intentions-journalier",
        name: "Carnet d'intentions journalier",
        description: "Carnet structuré pour poser ses intentions chaque jour.",
        priceCfa: 2800,
        stock: 18,
      },
      {
        slug: "carnet-intentions-lunaire",
        name: "Carnet d'intentions lunaire",
        description: "Carnet organisé autour du cycle lunaire.",
        priceCfa: 3200,
        stock: 13,
      },
    ],
  },
];

async function seedSection(
  section: "LIBRAIRIE" | "DIETETIQUE" | "FOURNITURES",
  categories: CategorySeed[],
) {
  for (const cat of categories) {
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, section, order: cat.order },
      create: { slug: cat.slug, name: cat.name, section, order: cat.order },
    });

    for (const product of cat.products) {
      await prisma.product.upsert({
        where: { slug: product.slug },
        update: {
          name: product.name,
          description: product.description,
          priceCfa: product.priceCfa,
          stock: product.stock,
          author: product.author,
          imageUrl: product.imageUrl,
          categoryId: category.id,
        },
        create: {
          slug: product.slug,
          name: product.name,
          description: product.description,
          priceCfa: product.priceCfa,
          stock: product.stock,
          author: product.author,
          imageUrl: product.imageUrl,
          categoryId: category.id,
        },
      });
    }
  }
}

async function seedDeliveryZones() {
  // Tarifs indicatifs — à valider avec le client avant mise en production
  // (cahier des charges, section 11, question 4).
  const zones = [
    {
      slug: "cotonou",
      name: "Cotonou (moto/zem)",
      feeCfa: 1000,
      description: "Livraison à moto dans Cotonou.",
      order: 1,
    },
    {
      slug: "reste-benin",
      name: "Reste du Bénin (bus)",
      feeCfa: 3000,
      description: "Livraison par bus vers les autres villes du Bénin.",
      order: 2,
    },
    {
      slug: "international",
      name: "International (DHL)",
      feeCfa: 15000,
      description: "Livraison internationale via DHL.",
      order: 3,
    },
  ];

  for (const zone of zones) {
    await prisma.deliveryZone.upsert({
      where: { slug: zone.slug },
      update: zone,
      create: zone,
    });
  }
}

// Dates relatives à "maintenant" : des dates fixes finiraient par passer et
// disparaître de la liste des prochains ateliers (listUpcomingTrainings
// filtre startAt >= maintenant).
function daysFromNow(days: number, hour: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

type TrainingSeed = {
  slug: string;
  title: string;
  description: string;
  theme:
    | "KABBALE"
    | "ANGEOLOGIE"
    | "ASTROLOGIE"
    | "NUMEROLOGIE"
    | "GNOSE"
    | "PHILOSOPHIE"
    | "ALCHIMIE";
  mode: "PRESENTIEL" | "DISTANCE" | "HYBRIDE";
  priceCfa: number;
  startAt: Date;
  durationMin: number;
  capacity: number;
  location?: string;
  remoteLink?: string;
};

const LIBRAIRIE_ADDRESS = "Librairie Le Griffon, Cotonou";

const TRAININGS: TrainingSeed[] = [
  {
    slug: "kabbale-pratique-initiation",
    title: "Kabbale pratique — initiation",
    description: "Atelier d'introduction à l'arbre de vie et à ses applications pratiques.",
    theme: "KABBALE",
    mode: "HYBRIDE",
    priceCfa: 15000,
    startAt: daysFromNow(10, 17),
    durationMin: 150,
    capacity: 12,
    location: LIBRAIRIE_ADDRESS,
    remoteLink: "https://meet.example.com/griffon-kabbale-10",
  },
  {
    slug: "kabbale-pratique-approfondissement",
    title: "Kabbale pratique — approfondissement",
    description: "Pour les participants ayant suivi l'initiation : exercices avancés.",
    theme: "KABBALE",
    mode: "PRESENTIEL",
    priceCfa: 18000,
    startAt: daysFromNow(24, 17),
    durationMin: 150,
    capacity: 10,
    location: LIBRAIRIE_ADDRESS,
  },
  {
    slug: "angeologie-decouverte",
    title: "Angéologie — découverte des 72 anges",
    description: "Introduction à la hiérarchie angélique et aux 72 anges de la kabbale.",
    theme: "ANGEOLOGIE",
    mode: "HYBRIDE",
    priceCfa: 14000,
    startAt: daysFromNow(12, 18),
    durationMin: 120,
    capacity: 15,
    location: LIBRAIRIE_ADDRESS,
    remoteLink: "https://meet.example.com/griffon-ang-12",
  },
  {
    slug: "angeologie-invocations",
    title: "Angéologie — invocations et prières",
    description: "Pratique des invocations angéliques et des temps de prière associés.",
    theme: "ANGEOLOGIE",
    mode: "DISTANCE",
    priceCfa: 16000,
    startAt: daysFromNow(28, 19),
    durationMin: 120,
    capacity: 20,
    remoteLink: "https://meet.example.com/griffon-ang-28",
  },
  {
    slug: "astrologie-theme-natal",
    title: "Astrologie — lecture du thème natal",
    description: "Apprendre à dresser et interpréter un thème natal : signes, maisons, aspects.",
    theme: "ASTROLOGIE",
    mode: "HYBRIDE",
    priceCfa: 15000,
    startAt: daysFromNow(14, 17),
    durationMin: 150,
    capacity: 12,
    location: LIBRAIRIE_ADDRESS,
    remoteLink: "https://meet.example.com/griffon-astro-14",
  },
  {
    slug: "astrologie-transits",
    title: "Astrologie — transits et prévisions",
    description: "Étude des transits planétaires et de leur utilisation en prévision.",
    theme: "ASTROLOGIE",
    mode: "PRESENTIEL",
    priceCfa: 17000,
    startAt: daysFromNow(35, 17),
    durationMin: 150,
    capacity: 10,
    location: LIBRAIRIE_ADDRESS,
  },
  {
    slug: "numerologie-fondements",
    title: "Numérologie — fondements",
    description: "Les nombres de base : chemin de vie, expression, cycles personnels.",
    theme: "NUMEROLOGIE",
    mode: "DISTANCE",
    priceCfa: 12000,
    startAt: daysFromNow(9, 19),
    durationMin: 120,
    capacity: 20,
    remoteLink: "https://meet.example.com/griffon-num-9",
  },
  {
    slug: "numerologie-kabbalistique-atelier",
    title: "Numérologie kabbalistique",
    description: "La guematria appliquée : analyser les noms et les dates selon la tradition.",
    theme: "NUMEROLOGIE",
    mode: "HYBRIDE",
    priceCfa: 15000,
    startAt: daysFromNow(31, 17),
    durationMin: 150,
    capacity: 12,
    location: LIBRAIRIE_ADDRESS,
    remoteLink: "https://meet.example.com/griffon-num-31",
  },
  {
    slug: "philosophie-esoterique-courants",
    title: "Philosophie ésotérique — grands courants",
    description: "Panorama des courants ésotériques occidentaux du XIXe siècle à nos jours.",
    theme: "PHILOSOPHIE",
    mode: "PRESENTIEL",
    priceCfa: 10000,
    startAt: daysFromNow(7, 18),
    durationMin: 120,
    capacity: 18,
    location: LIBRAIRIE_ADDRESS,
  },
  {
    slug: "philosophie-esoterique-hermetisme",
    title: "Philosophie ésotérique — l'hermétisme",
    description: "Le Corpus Hermeticum et son influence sur la pensée occidentale.",
    theme: "PHILOSOPHIE",
    mode: "DISTANCE",
    priceCfa: 11000,
    startAt: daysFromNow(21, 19),
    durationMin: 120,
    capacity: 25,
    remoteLink: "https://meet.example.com/griffon-philo-21",
  },
  {
    slug: "alchimie-symbolisme",
    title: "Alchimie — initiation au symbolisme",
    description: "Lecture des principaux symboles alchimiques et de leur signification.",
    theme: "ALCHIMIE",
    mode: "PRESENTIEL",
    priceCfa: 16000,
    startAt: daysFromNow(17, 17),
    durationMin: 150,
    capacity: 10,
    location: LIBRAIRIE_ADDRESS,
  },
  {
    slug: "alchimie-pratiques-spagyriques",
    title: "Alchimie — pratiques spagyriques",
    description: "Introduction aux préparations spagyriques à base de plantes.",
    theme: "ALCHIMIE",
    mode: "HYBRIDE",
    priceCfa: 20000,
    startAt: daysFromNow(38, 17),
    durationMin: 180,
    capacity: 8,
    location: LIBRAIRIE_ADDRESS,
    remoteLink: "https://meet.example.com/griffon-alchimie-38",
  },
];

async function seedTrainings() {
  for (const training of TRAININGS) {
    await prisma.training.upsert({
      where: { slug: training.slug },
      update: {
        title: training.title,
        description: training.description,
        theme: training.theme,
        mode: training.mode,
        priceCfa: training.priceCfa,
        startAt: training.startAt,
        durationMin: training.durationMin,
        capacity: training.capacity,
        location: training.location,
        remoteLink: training.remoteLink,
      },
      create: {
        slug: training.slug,
        title: training.title,
        description: training.description,
        theme: training.theme,
        mode: training.mode,
        priceCfa: training.priceCfa,
        startAt: training.startAt,
        durationMin: training.durationMin,
        capacity: training.capacity,
        seatsRemaining: training.capacity,
        location: training.location,
        remoteLink: training.remoteLink,
      },
    });
  }
}

const BOX_PLANS = [
  {
    slug: "box-mensuelle",
    name: "Box mensuelle",
    billingPeriodMonths: 1,
    priceCfa: 15000,
    description: "Un livre, une pierre et une bougie thématique chaque mois.",
    order: 1,
  },
  {
    slug: "box-trimestrielle",
    name: "Box trimestrielle",
    billingPeriodMonths: 3,
    priceCfa: 40000,
    description: "La formule mensuelle, facturée tous les trois mois.",
    order: 2,
  },
  {
    slug: "box-annuelle",
    name: "Box annuelle",
    billingPeriodMonths: 12,
    priceCfa: 150000,
    description: "La formule la plus avantageuse, facturée une fois par an.",
    order: 3,
  },
];

async function seedBoxPlans() {
  for (const plan of BOX_PLANS) {
    await prisma.boxPlan.upsert({
      where: { slug: plan.slug },
      update: plan,
      create: plan,
    });
  }
}

// Supprime les entrées d'anciennes versions du seed (renommages de
// catégories, produits et ateliers retirés) : l'upsert seul ne nettoie pas ce
// qui n'existe plus dans la liste. En cas de contrainte FK (produit déjà
// commandé), l'entrée est conservée et le seed continue.
async function pruneStaleEntries() {
  const catalog = [...LIBRAIRIE, ...DIETETIQUE, ...FOURNITURES];
  const keptCategorySlugs = catalog.map((c) => c.slug);
  const keptProductSlugs = catalog.flatMap((c) => c.products.map((p) => p.slug));
  const keptTrainingSlugs = TRAININGS.map((t) => t.slug);

  const staleCategories = await prisma.category.findMany({
    where: { slug: { notIn: keptCategorySlugs } },
    select: { id: true, slug: true },
  });
  for (const cat of staleCategories) {
    try {
      await prisma.product.deleteMany({ where: { categoryId: cat.id } });
      await prisma.category.delete({ where: { id: cat.id } });
    } catch {
      console.warn(`Catégorie conservée (liée à des commandes) : ${cat.slug}`);
    }
  }

  const staleProducts = await prisma.product.findMany({
    where: { slug: { notIn: keptProductSlugs } },
    select: { id: true, slug: true },
  });
  for (const product of staleProducts) {
    try {
      await prisma.product.delete({ where: { id: product.id } });
    } catch {
      console.warn(`Produit conservé (lié à des commandes) : ${product.slug}`);
    }
  }

  const staleTrainings = await prisma.training.findMany({
    where: { slug: { notIn: keptTrainingSlugs } },
    select: { id: true, slug: true },
  });
  for (const training of staleTrainings) {
    try {
      await prisma.training.delete({ where: { id: training.id } });
    } catch {
      console.warn(`Formation conservée (liée à des inscriptions) : ${training.slug}`);
    }
  }
}

async function main() {
  await pruneStaleEntries();
  await seedSection("LIBRAIRIE", LIBRAIRIE);
  await seedSection("DIETETIQUE", DIETETIQUE);
  await seedSection("FOURNITURES", FOURNITURES);
  await seedDeliveryZones();
  await seedTrainings();
  await seedBoxPlans();

  const productCount = await prisma.product.count();
  const trainingCount = await prisma.training.count();
  console.log(`Seed terminé : ${productCount} produits, ${trainingCount} formations.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
