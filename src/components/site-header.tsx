import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/app/(auth)/actions";
import { getCartItemCount } from "@/lib/cart";
import { NavPillars } from "@/components/nav-pillars";
import { MobileNav } from "@/components/mobile-nav";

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

  const cartLabel = `Panier${cartCount > 0 ? ` (${cartCount})` : ""}`;
  const accountLinks = user
    ? [
        { href: "/compte", label: "Mon compte" },
        ...(user.role === "ADMIN"
          ? [{ href: "/admin", label: "Administration" }]
          : []),
      ]
    : [
        { href: "/connexion", label: "Connexion" },
        { href: "/inscription", label: "Créer un compte" },
      ];

  const mobileItems = [
    ...PILIERS,
    { href: "/panier", label: cartLabel },
    ...accountLinks,
  ];

  return (
    <header className="relative bg-bordeaux text-beige">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="text-xl font-semibold tracking-wide text-gold">
          Le Griffon
        </Link>

        {/* Navigation bureau */}
        <div className="hidden items-center gap-4 text-sm md:flex">
          <NavPillars items={PILIERS} />
          <Link href="/panier" className="hover:text-gold">
            {cartLabel}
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

        {/* Navigation mobile (menu hamburger) */}
        <MobileNav
          items={mobileItems}
          logoutAction={user ? logoutAction : undefined}
        />
      </div>
    </header>
  );
}
