import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";

export default function InscriptionPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 sm:px-6">
      <p className="kicker">Rejoindre Le Griffon</p>
      <h1 className="mt-3 font-serif text-3xl font-semibold text-brand-deep">Créer un compte</h1>
      <div className="mystic-card mt-7 p-6 sm:p-7">
        <RegisterForm />
      </div>
      <p className="mt-6 text-sm text-parchment/70">
        Déjà inscrit ?{" "}
        <Link href="/connexion" className="text-brand underline-offset-4 hover:underline">Se connecter</Link>
      </p>
    </div>
  );
}
