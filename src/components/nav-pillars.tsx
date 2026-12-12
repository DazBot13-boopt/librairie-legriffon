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
    <nav className="flex flex-nowrap items-center gap-1 sm:gap-2">
      {items.map((item) => {
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`whitespace-nowrap rounded-md px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors ${
              active
                ? "bg-brand-soft text-brand-deep"
                : "text-foreground/65 hover:text-brand"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
