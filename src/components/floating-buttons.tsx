import Link from "next/link";
import { getCartItemCount } from "@/lib/cart";
import { prisma } from "@/lib/prisma";

/**
 * Boutons flottants en bas à droite, visibles sur toutes les pages :
 * panier (avec compteur d'articles) puis WhatsApp au-dessus.
 */
export async function FloatingButtons() {
  // Le numéro vient des réglages admin (base de données) ; la variable
  // d'environnement WHATSAPP_NUMBER sert encore de repli éventuel.
  const [cartCount, whatsappSetting] = await Promise.all([
    getCartItemCount(),
    prisma.siteSetting.findUnique({ where: { key: "whatsapp_number" } }),
  ]);
  const whatsappNumber = whatsappSetting?.value || process.env.WHATSAPP_NUMBER || "";

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {whatsappNumber && (
        <a
          href={`https://wa.me/${whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Nous contacter sur WhatsApp"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6" aria-hidden>
            <path d="M12.04 2a9.9 9.9 0 00-8.5 14.96L2 22l5.2-1.5A9.9 9.9 0 1012.04 2zm0 1.8a8.1 8.1 0 11-4.16 15.05l-.3-.18-3.08.9.9-3-.2-.31a8.1 8.1 0 016.84-12.46zm-3.1 4.23c-.17 0-.45.06-.68.31-.23.25-.9.88-.9 2.14 0 1.26.92 2.48 1.05 2.65.13.17 1.8 2.75 4.36 3.85 2.16.93 2.6.74 3.07.7.47-.05 1.52-.62 1.73-1.22.21-.6.21-1.11.15-1.22-.06-.11-.23-.17-.49-.3-.25-.13-1.52-.75-1.76-.83-.24-.09-.41-.13-.58.12-.17.25-.67.83-.82 1-.15.17-.3.2-.55.06a6.82 6.82 0 01-2.02-1.24 7.6 7.6 0 01-1.4-1.74c-.15-.25-.02-.38.11-.51.11-.11.25-.3.38-.44.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.12-.57-1.38-.78-1.89-.2-.48-.4-.42-.56-.43l-.58-.01z" />
          </svg>
        </a>
      )}

      <Link
        href="/panier"
        aria-label={`Panier${cartCount > 0 ? `, ${cartCount} article${cartCount > 1 ? "s" : ""}` : ""}`}
        className="relative flex h-14 w-14 items-center justify-center rounded-full border-2 border-gold bg-bordeaux text-gold shadow-xl transition hover:scale-105 hover:bg-bordeaux-dark"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-7 w-7" aria-hidden>
          <circle cx="9" cy="20" r="1.5" />
          <circle cx="17" cy="20" r="1.5" />
          <path d="M3 3h2l2.4 12.2a1 1 0 001 .8h8.9a1 1 0 001-.76L20 8H6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {cartCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-gold px-1 text-xs font-bold text-bordeaux">
            {cartCount}
          </span>
        )}
      </Link>
    </div>
  );
}
