"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavPillars({
  items,
}: {
  items: { href: string; label: string }[];
}) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap items-center gap-2 text-sm">
      {items.map((item) => {
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={
              active
                ? "rounded border border-gold bg-bordeaux-dark px-2.5 py-1 font-medium text-gold"
                : "px-2.5 py-1 hover:text-gold"
            }
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
