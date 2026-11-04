import "server-only";
import { cookies } from "next/headers";
import { getIronSession, type SessionOptions } from "iron-session";
import { SESSION_COOKIE_NAME, getSessionSecret } from "@/lib/session-config";
import type { Role } from "@/generated/prisma/client";

export interface SessionData {
  userId?: string;
  role?: Role;
}

const sessionOptions: SessionOptions = {
  cookieName: SESSION_COOKIE_NAME,
  password: getSessionSecret(),
  ttl: 60 * 60 * 24 * 7, // 7 jours
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  },
  onUnsealError: (reason) => {
    // A tampered or mis-rotated cookie always falls back to an empty
    // session; logging it is what makes that distinguishable from a
    // normal, expired one (cahier des charges 7.8: journalisation des
    // échecs d'authentification).
    if (reason !== "expired") {
      console.warn(`[session] cookie rejetée (${reason})`);
    }
  },
};

export async function getSession() {
  return getIronSession<SessionData>(await cookies(), sessionOptions);
}
