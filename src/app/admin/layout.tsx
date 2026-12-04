export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-full">
      {/* Fond griffon commun à toutes les pages admin, voilé pour rester lisible */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-cover bg-center opacity-15"
        style={{ backgroundImage: "url(/griffon-hero-poster.jpg)" }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}
