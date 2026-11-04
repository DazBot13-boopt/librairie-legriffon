import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { hash, verify } from "@node-rs/argon2";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import type { Role } from "@/generated/prisma/client";

export type CurrentUser = {
  id: string;
  name: string | null;
  email: string;
  role: Role;
};

/**
 * Data Access Layer: the one place that reads the session and turns it into
 * a user. `cache()` dedupes repeated calls within a single render pass, not
 * across requests, so the session is still re-checked on every request
 * (cahier des charges 7.4: autorisations vérifiées sur chaque opération
 * serveur).
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await getSession();
  if (!session.userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, role: true },
  });

  return user ?? null;
});

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }
  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    redirect("/");
  }
  return user;
}

export async function hashPassword(password: string): Promise<string> {
  // @node-rs/argon2 defaults to Argon2id, as required by the cahier des
  // charges (7.4).
  return hash(password);
}

export async function verifyPassword(
  hashed: string,
  password: string,
): Promise<boolean> {
  return verify(hashed, password);
}
