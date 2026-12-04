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
    <nav className="flex flex-nowrap items-center gap-1 text-xs sm:gap-3 sm:text-sm">
      {items.map((item) => {
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`whitespace-nowrap rounded px-2 py-1.5 sm:px-3 sm:py-2 ${
              active
                ? "border border-gold bg-bordeaux-dark font-medium text-gold"
                : "text-beige hover:text-gold"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
