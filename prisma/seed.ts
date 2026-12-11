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
    slug: "kabbale",
    name: "Kabbale & tradition hébraïque",
    order: 1,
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
    ],
  },
  {
    slug: "spiritualite",
    name: "Spiritualité & ésotérisme",
    order: 2,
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
    slug: "rituels-magie",
    name: "Rituels & Magie",
    order: 3,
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
        slug: "kabaleb-prieres-forces-mal",
        name: "Prières contre les forces du mal",
        description: "Prières de protection contre les forces du mal.",
        priceCfa: 5000,
        stock: 12,
        author: "Kabaleb",
        imageUrl: "/couvertures/livre-12.jpg",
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
    ],
  },
  {
    slug: "astrologie",
    name: "Astrologie",
    order: 4,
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
    ],
  },
  {
    slug: "textes-sacres",
    name: "Textes sacrés",
    order: 5,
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
    slug: "livres-bien-etre",
    name: "Livres de bien-être",
    order: 1,
    products: [
      {
        slug: "alimentation-vivante-guide",
        name: "L'alimentation vivante, guide pratique",
        description: "Principes et recettes de l'alimentation vivante.",
        priceCfa: 5500,
        stock: 10,
        author: "N. Agbessi",
      },
      {
        slug: "respirer-pour-se-recentrer",
        name: "Respirer pour se recentrer",
        description: "Exercices de respiration pour la gestion du stress.",
        priceCfa: 4500,
        stock: 14,
        author: "N. Agbessi",
      },
    ],
  },
  {
    slug: "plantes-medicinales",
    name: "Plantes médicinales",
    order: 2,
    products: [
      {
        slug: "moringa-seche-100g",
        name: "Moringa séché (100g)",
        description: "Feuilles de moringa séchées, origine locale.",
        priceCfa: 2000,
        stock: 35,
      },
      {
        slug: "tisane-gingembre-citronnelle",
        name: "Tisane gingembre & citronnelle",
        description: "Mélange de plantes locales, boîte de 20 sachets.",
        priceCfa: 2200,
        stock: 28,
      },
    ],
  },
  {
    slug: "nutrition-naturelle",
    name: "Nutrition naturelle",
    order: 3,
    products: [
      {
        slug: "miel-brut-250ml",
        name: "Miel brut non pasteurisé (250ml)",
        description: "Miel local non pasteurisé.",
        priceCfa: 3500,
        stock: 20,
      },
      {
        slug: "huile-de-coco-vierge-250ml",
        name: "Huile de coco vierge (250ml)",
        description: "Huile de coco pressée à froid, usage alimentaire.",
        priceCfa: 3000,
        stock: 22,
      },
    ],
  },
];

const FOURNITURES: CategorySeed[] = [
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
  theme: "KABBALE" | "GNOSE" | "PHILOSOPHIE" | "ALCHIMIE";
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
    slug: "gnose-textes-fondateurs",
    title: "Gnose — lecture des textes fondateurs",
    description: "Étude commentée d'extraits de la bibliothèque de Nag Hammadi.",
    theme: "GNOSE",
    mode: "DISTANCE",
    priceCfa: 12000,
    startAt: daysFromNow(14, 19),
    durationMin: 120,
    capacity: 20,
    remoteLink: "https://meet.example.com/griffon-gnose-14",
  },
  {
    slug: "gnose-pratiques-contemplatives",
    title: "Gnose — pratiques contemplatives",
    description: "Exercices de contemplation issus de la tradition gnostique.",
    theme: "GNOSE",
    mode: "HYBRIDE",
    priceCfa: 14000,
    startAt: daysFromNow(31, 17),
    durationMin: 120,
    capacity: 15,
    location: LIBRAIRIE_ADDRESS,
    remoteLink: "https://meet.example.com/griffon-gnose-31",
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

async function main() {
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
