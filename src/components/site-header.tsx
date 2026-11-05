import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/app/(auth)/actions";
import { getCartItemCount } from "@/lib/cart";

const PILIERS = [
  { href: "/librairie", label: "Librairie" },
  { href: "/dietetique", label: "Diététique" },
  { href: "/fournitures", label: "Fournitures" },
  { href: "/formation", label: "Formation" },
  { href: "/box", label: "Box" },
];

export async function SiteHeader() {
  const [user, cartCount] = await Promise.all([
    getCurrentUser(),
    getCartItemCount(),
  ]);

  return (
    <header className="bg-bordeaux text-beige">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="text-xl font-semibold tracking-wide text-gold">
          Le Griffon
        </Link>

        <nav className="flex flex-wrap items-center gap-4 text-sm">
          {PILIERS.map((pilier) => (
            <Link
              key={pilier.href}
              href={pilier.href}
              className="hover:text-gold"
            >
              {pilier.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4 text-sm">
          <Link href="/panier" className="hover:text-gold">
            Panier{cartCount > 0 && ` (${cartCount})`}
          </Link>
          {user ? (
            <>
              <Link href="/compte" className="hover:text-gold">
                Mon compte
              </Link>
              {user.role === "ADMIN" && (
                <Link href="/admin" className="hover:text-gold">
                  Administration
                </Link>
              )}
              <form action={logoutAction}>
                <button type="submit" className="hover:text-gold">
                  Déconnexion
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/connexion" className="hover:text-gold">
                Connexion
              </Link>
              <Link
                href="/inscription"
                className="rounded border border-gold bg-bordeaux-dark px-3 py-1.5 font-medium text-gold hover:bg-gold hover:text-bordeaux-dark"
              >
                Créer un compte
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
