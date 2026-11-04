import * as z from "zod";

// .trim().toLowerCase() must run before the .email() format check, hence
// the .pipe(): chained after z.email() they'd normalize too late to fix
// input that only fails the format check because of case or whitespace.
const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Adresse email invalide"));

export const registerSchema = z.object({
  name: z.string().trim().min(2, "2 caractères minimum").max(100),
  email: emailField,
  password: z
    .string()
    .min(10, "10 caractères minimum")
    .regex(/[a-z]/, "Au moins une minuscule")
    .regex(/[A-Z]/, "Au moins une majuscule")
    .regex(/[0-9]/, "Au moins un chiffre"),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Mot de passe requis"),
});
