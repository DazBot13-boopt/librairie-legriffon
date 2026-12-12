import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveSettingAction } from "@/app/admin/actions";
import { SettingForm } from "@/components/admin/setting-form";

export default async function AdminSettingsPage() {
  await requireAdmin();

  const settings = await prisma.siteSetting.findMany();
  const whatsapp = settings.find((s) => s.key === "whatsapp_number")?.value ?? "";

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/admin" className="text-sm text-bordeaux underline hover:text-brand">
        ← Administration
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-bordeaux">Réglages</h1>

      <section className="mt-6 rounded-xl border border-bordeaux/15 bg-beige p-5">
        <h2 className="font-semibold text-bordeaux">Numéro WhatsApp de la boutique</h2>
        <p className="mt-1 text-sm text-foreground/60">
          Le bouton vert flottant apparaît sur tout le site dès qu&apos;un numéro
          est renseigné. Format international : +229… — vide = bouton masqué.
        </p>
        <SettingForm settingKey="whatsapp_number" initialValue={whatsapp} />
      </section>
    </div>
  );
}
