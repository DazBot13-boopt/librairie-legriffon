import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AdminPage() {
  const user = await requireAdmin();
  const [productCount, categoryCount, orderCount, subscriptionCount, userCount] = await Promise.all([
    prisma.product.count(),
    prisma.category.count(),
    prisma.order.count(),
    prisma.subscription.count(),
    prisma.user.count(),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold text-bordeaux">Administration</h1>
      <p className="mt-2 text-sm text-foreground/60">Connecté : {user.email}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/produits"
          className="rounded-xl border border-bordeaux/15 bg-beige p-6 transition hover:border-gold hover:shadow"
        >
          <h2 className="text-lg font-semibold text-bordeaux">Produits</h2>
          <p className="mt-1 text-sm text-foreground/60">
            {productCount} produits — ajouter, modifier, images, activation
          </p>
        </Link>
        <Link
          href="/admin/categories"
          className="rounded-xl border border-bordeaux/15 bg-beige p-6 transition hover:border-gold hover:shadow"
        >
          <h2 className="text-lg font-semibold text-bordeaux">Catégories</h2>
          <p className="mt-1 text-sm text-foreground/60">
            {categoryCount} catégories — organisation des rayons
          </p>
        </Link>
        <Link
          href="/admin/formations"
          className="rounded-xl border border-bordeaux/15 bg-beige p-6 transition hover:border-gold hover:shadow"
        >
          <h2 className="text-lg font-semibold text-bordeaux">Formations</h2>
          <p className="mt-1 text-sm text-foreground/60">
            Ateliers — création, modification, inscrits
          </p>
        </Link>
        <Link
          href="/admin/commandes"
          className="rounded-xl border border-bordeaux/15 bg-beige p-6 transition hover:border-gold hover:shadow"
        >
          <h2 className="text-lg font-semibold text-bordeaux">Commandes</h2>
          <p className="mt-1 text-sm text-foreground/60">
            {orderCount} commandes — suivi et changement de statut
          </p>
        </Link>
        <Link
          href="/admin/abonnements"
          className="rounded-xl border border-bordeaux/15 bg-beige p-6 transition hover:border-gold hover:shadow"
        >
          <h2 className="text-lg font-semibold text-bordeaux">Abonnements</h2>
          <p className="mt-1 text-sm text-foreground/60">
            {subscriptionCount} abonnements Box — activation et suivi
          </p>
        </Link>
        <Link
          href="/admin/reglages"
          className="rounded-xl border border-bordeaux/15 bg-beige p-6 transition hover:border-gold hover:shadow"
        >
          <h2 className="text-lg font-semibold text-bordeaux">Réglages</h2>
          <p className="mt-1 text-sm text-foreground/60">
            Numéro WhatsApp du bouton flottant
          </p>
        </Link>
        <Link
          href="/admin/utilisateurs"
          className="rounded-xl border border-bordeaux/15 bg-beige p-6 transition hover:border-gold hover:shadow"
        >
          <h2 className="text-lg font-semibold text-bordeaux">Utilisateurs</h2>
          <p className="mt-1 text-sm text-foreground/60">
            {userCount} comptes — clients et administrateurs
          </p>
        </Link>
      </div>
    </div>
  );
}
