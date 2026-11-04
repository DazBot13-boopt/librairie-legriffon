import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export default function ConnexionPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-semibold text-bordeaux">Connexion</h1>
      <div className="mt-6">
        <LoginForm />
      </div>
      <p className="mt-6 text-sm text-foreground/70">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="text-bordeaux underline">
          Créer un compte
        </Link>
      </p>
    </div>
  );
}
