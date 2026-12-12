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
    <header className="sticky top-0 z-40 border-b border-line bg-cream/85 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="group flex items-center gap-2.5" aria-label="Le Griffon, accueil">
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-full border border-brand/40 text-brand transition-colors group-hover:border-brand">
              <svg viewBox="0 0 24 24" fill="none" className="size-5">
                <path d="M12 2l2.3 5.6L20 8l-4 4 1 6-5-3-5 3 1-6-4-4 5.7-.4L12 2z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="engraved text-lg text-brand-deep sm:text-xl">Le Griffon</span>
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            <NavPillars items={PILIERS} />
          </div>

          <div className="flex items-center gap-3 text-xs sm:gap-4">
            {user ? (
              <>
                <Link href="/compte" className="font-medium text-foreground/75 transition-colors hover:text-brand">
                  Mon compte
                </Link>
                {user.role === "ADMIN" && (
                  <Link href="/admin" className="font-medium text-foreground/75 transition-colors hover:text-brand">
                    Admin
                  </Link>
                )}
                <form action={logoutAction}>
                  <button type="submit" className="font-medium text-foreground/60 transition-colors hover:text-brand">
                    Déconnexion
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link href="/connexion" className="hidden font-medium text-foreground/75 transition-colors hover:text-brand sm:inline">
                  Connexion
                </Link>
                <Link href="/inscription" className="btn-ghost px-3 py-1.5 text-xs font-semibold">
                  Créer un compte
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="-mx-4 mt-2 overflow-x-auto px-4 pb-0.5 lg:hidden">
          <div className="flex items-center gap-1">
            <NavPillars items={PILIERS} />
          </div>
        </div>
      </div>
    </header>
  );
}
