"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { registerSchema, loginSchema } from "@/lib/validation/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { mergeAnonymousCartIntoUser } from "@/lib/cart";

export type AuthFormState =
  | { errors?: Record<string, string[]>; message?: string }
  | undefined;

async function clientIp() {
  const requestHeaders = await headers();
  return requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export async function registerAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { name, email, password } = parsed.data;

  const ip = await clientIp();
  const rateLimit = checkRateLimit(`register:${ip}`, {
    limit: 5,
    windowMs: 60_000,
  });
  if (!rateLimit.allowed) {
    return { message: "Trop de tentatives, réessayez dans une minute." };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    // Deliberately vague: confirming an email is already registered would
    // let an attacker enumerate accounts.
    return { errors: { email: ["Impossible de créer ce compte."] } };
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { name, email, passwordHash },
    select: { id: true, role: true },
  });

  const session = await getSession();
  session.userId = user.id;
  session.role = user.role;
  await session.save();
  await mergeAnonymousCartIntoUser(user.id);

  redirect("/compte");
}

export async function loginAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { email, password } = parsed.data;
  const genericError: AuthFormState = { message: "Email ou mot de passe incorrect." };

  const ip = await clientIp();
  const rateLimit = checkRateLimit(`login:${ip}:${email}`, {
    limit: 10,
    windowMs: 5 * 60_000,
  });
  if (!rateLimit.allowed) {
    return { message: "Trop de tentatives, réessayez plus tard." };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Hash anyway so a non-existent account doesn't respond faster than a
    // real one (timing side channel for account enumeration).
    await hashPassword(password);
    return genericError;
  }

  const valid = await verifyPassword(user.passwordHash, password);
  if (!valid) {
    return genericError;
  }

  const session = await getSession();
  session.userId = user.id;
  session.role = user.role;
  await session.save();
  await mergeAnonymousCartIntoUser(user.id);

  redirect(user.role === "ADMIN" ? "/admin" : "/compte");
}

export async function logoutAction() {
  const session = await getSession();
  session.destroy();
  redirect("/");
}
