import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";

export default function InscriptionPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-semibold text-bordeaux">Créer un compte</h1>
      <div className="mt-6">
        <RegisterForm />
      </div>
      <p className="mt-6 text-sm text-foreground/70">
        Déjà inscrit ?{" "}
        <Link href="/connexion" className="text-bordeaux underline">
          Se connecter
        </Link>
      </p>
    </div>
  );
}
