import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "short",
  timeZone: "Africa/Porto-Novo",
});

export default async function AdminUsersPage() {
  await requireAdmin();

  const users = await prisma.user.findMany({
    include: {
      _count: {
        select: { orders: true, subscriptions: true, trainingRegistrations: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/admin" className="text-sm text-bordeaux underline hover:text-brand">
        ← Administration
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-bordeaux">Utilisateurs</h1>
      <p className="text-sm text-foreground/60">{users.length} comptes créés sur le site</p>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="border-b border-bordeaux/20 text-xs uppercase text-foreground/50">
              <th className="py-2 pr-3">Nom</th>
              <th className="py-2 pr-3">Email</th>
              <th className="py-2 pr-3">Rôle</th>
              <th className="py-2 pr-3">Inscrit le</th>
              <th className="py-2 pr-3">Commandes</th>
              <th className="py-2 pr-3">Abonnements</th>
              <th className="py-2 pr-3">Formations</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-bordeaux/10">
                <td className="py-2 pr-3">{user.name ?? "—"}</td>
                <td className="py-2 pr-3">{user.email}</td>
                <td className="py-2 pr-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    user.role === "ADMIN" ? "bg-bordeaux text-brand" : "bg-gray-100 text-gray-700"
                  }`}>
                    {user.role === "ADMIN" ? "Admin" : "Client"}
                  </span>
                </td>
                <td className="py-2 pr-3 whitespace-nowrap">{dateFormatter.format(user.createdAt)}</td>
                <td className="py-2 pr-3">{user._count.orders}</td>
                <td className="py-2 pr-3">{user._count.subscriptions}</td>
                <td className="py-2 pr-3">{user._count.trainingRegistrations}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && (
          <p className="py-8 text-center text-sm text-foreground/50">Aucun utilisateur.</p>
        )}
      </div>
    </div>
  );
}
