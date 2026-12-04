"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type NavItem = { href: string; label: string };

export function MobileNav({
  items,
  logoutAction,
}: {
  items: NavItem[];
  logoutAction?: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Referme le menu après chaque navigation.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        className="rounded border border-gold/60 px-3 py-1.5 text-gold"
      >
        {open ? "✕" : "☰"}
      </button>

      {open && (
        <nav className="absolute inset-x-0 top-full z-50 border-t border-gold/30 bg-bordeaux shadow-lg">
          <ul className="mx-auto flex max-w-5xl flex-col px-4 py-2 text-sm">
            {items.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`block rounded px-2 py-2.5 ${
                      active
                        ? "border border-gold bg-bordeaux-dark font-medium text-gold"
                        : "hover:text-gold"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            {logoutAction && (
              <li>
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="block w-full rounded px-2 py-2.5 text-left hover:text-gold"
                  >
                    Déconnexion
                  </button>
                </form>
              </li>
            )}
          </ul>
        </nav>
      )}
    </div>
  );
}
