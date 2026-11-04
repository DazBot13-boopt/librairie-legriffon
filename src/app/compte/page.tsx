import { requireUser } from "@/lib/auth";

export default async function ComptePage() {
  const user = await requireUser();

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-3xl font-semibold text-bordeaux">Mon compte</h1>
      <dl className="mt-6 space-y-2 text-foreground/80">
        <div>
          <dt className="inline font-medium">Nom : </dt>
          <dd className="inline">{user.name ?? "—"}</dd>
        </div>
        <div>
          <dt className="inline font-medium">Email : </dt>
          <dd className="inline">{user.email}</dd>
        </div>
        <div>
          <dt className="inline font-medium">Rôle : </dt>
          <dd className="inline">{user.role}</dd>
        </div>
      </dl>
      <p className="mt-8 text-sm text-foreground/60">
        Adresses, commandes, accès aux formations et gestion des box
        arriveront avec les phases correspondantes du projet.
      </p>
    </div>
  );
}
