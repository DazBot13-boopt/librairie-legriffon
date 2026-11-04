import { requireAdmin } from "@/lib/auth";

export default async function AdminPage() {
  const user = await requireAdmin();

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-3xl font-semibold text-bordeaux">
        Espace administrateur
      </h1>
      <p className="mt-4 text-foreground/80">Connecté en tant que {user.email}.</p>
      <p className="mt-8 rounded border border-gold/50 bg-beige p-4 text-sm text-foreground/70">
        La double authentification (MFA) est obligatoire pour les comptes
        administrateur (cahier des charges, section 7.4) ; les colonnes
        nécessaires existent déjà sur le modèle <code>User</code>, mais le
        flux d&apos;activation reste à construire avec les premiers écrans
        d&apos;administration.
      </p>
    </div>
  );
}
