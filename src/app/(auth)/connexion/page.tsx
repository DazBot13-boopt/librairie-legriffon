import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export default function ConnexionPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 sm:px-6">
      <p className="kicker">Votre grimoire</p>
      <h1 className="mt-3 font-serif text-3xl font-semibold text-brand-deep">Connexion</h1>
      <div className="mystic-card mt-7 p-6 sm:p-7">
        <LoginForm />
      </div>
      <p className="mt-6 text-sm text-parchment/70">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="text-brand underline-offset-4 hover:underline">Créer un compte</Link>
      </p>
    </div>
  );
}
