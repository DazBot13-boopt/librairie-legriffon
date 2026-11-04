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
    slug: "tarot-oracles",
    name: "Tarot & Oracles",
    order: 2,
    products: [
      {
        slug: "tarot-de-marseille-jeu-et-livret",
        name: "Tarot de Marseille — jeu et livret",
        description: "Jeu de 78 cartes avec livret d'interprétation en français.",
        priceCfa: 8500,
        stock: 15,
      },
      {
        slug: "oracle-des-ancetres",
        name: "Oracle des ancêtres",
        description: "44 cartes illustrées pour la consultation et la méditation.",
        priceCfa: 7500,
        stock: 10,
      },
    ],
  },
  {
    slug: "rituels-magie",
    name: "Rituels & Magie",
    order: 3,
    products: [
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
    slug: "bougies-encens",
    name: "Bougies & Encens",
    order: 4,
    products: [
      {
        slug: "bougie-rituelle-doree",
        name: "Bougie rituelle dorée",
        description: "Bougie de cire naturelle pour rituels de prospérité.",
        priceCfa: 2500,
        stock: 30,
      },
      {
        slug: "encens-sauge-blanche",
        name: "Encens sauge blanche",
        description: "Bâtonnets d'encens pour purification de l'espace.",
        priceCfa: 1800,
        stock: 40,
      },
    ],
  },
  {
    slug: "pierres-cristaux",
    name: "Pierres & Cristaux",
    order: 5,
    products: [
      {
        slug: "améthyste-brute",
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
          categoryId: category.id,
        },
        create: {
          slug: product.slug,
          name: product.name,
          description: product.description,
          priceCfa: product.priceCfa,
          stock: product.stock,
          author: product.author,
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

async function main() {
  await seedSection("LIBRAIRIE", LIBRAIRIE);
  await seedSection("DIETETIQUE", DIETETIQUE);
  await seedSection("FOURNITURES", FOURNITURES);
  await seedDeliveryZones();

  const productCount = await prisma.product.count();
  console.log(`Seed terminé : ${productCount} produits.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
