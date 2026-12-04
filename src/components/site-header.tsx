import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/app/(auth)/actions";
import { NavPillars } from "@/components/nav-pillars";

const PILIERS = [
  { href: "/librairie", label: "Librairie" },
  { href: "/dietetique", label: "Diététique" },
  { href: "/fournitures", label: "Fournitures" },
  { href: "/formation", label: "Formation" },
];

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="bg-bordeaux text-beige">
      <div className="mx-auto max-w-5xl px-4 py-3">
        {/* Ligne principale : logo + rubriques (bureau) + compte */}
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="whitespace-nowrap text-lg font-semibold tracking-wide text-gold sm:text-xl">
            Le Griffon
          </Link>

          <div className="hidden items-center gap-2 md:flex">
            <NavPillars items={PILIERS} />
          </div>

          <div className="flex items-center gap-3 text-xs sm:gap-4 sm:text-sm">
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
                <Link
                  href="/inscription"
                  className="rounded border border-gold bg-bordeaux-dark px-2 py-1 font-medium text-gold hover:bg-gold hover:text-bordeaux-dark sm:px-3 sm:py-1.5"
                >
                  Créer un compte
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Rubriques visibles sur mobile : bandeau compact à défilement
            horizontal. Sur bureau elles sont dans la ligne principale. */}
        <div className="-mx-4 overflow-x-auto px-4 pb-1 pt-2 md:hidden">
          <div className="flex items-center gap-2">
            <NavPillars items={PILIERS} />
          </div>
        </div>
      </div>
    </header>
  );
}
