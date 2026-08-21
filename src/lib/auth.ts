import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = "nh_admin_session";
const ALG = "HS256";
const SESSION_LIFETIME = "7d";

function secretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set. Add it to your .env file (see .env.example).");
  }
  return new TextEncoder().encode(secret);
}

export type AdminSession = {
  sub: string; // admin id, as a string
  email: string;
  name: string;
};

/** Signs a new admin session token (used right after a successful login). */
export async function createSessionToken(payload: AdminSession) {
  return new SignJWT({ email: payload.email, name: payload.name })
    .setProtectedHeader({ alg: ALG })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(SESSION_LIFETIME)
    .sign(secretKey());
}

/** Verifies a raw token string, e.g. one read from a cookie. */
export async function verifySessionToken(token: string): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    if (!payload.sub || typeof payload.email !== "string") return null;
    return {
      sub: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : "",
    };
  } catch {
    return null;
  }
}

/** Reads and verifies the admin session from cookies in a server component or route handler. */
export async function getSessionFromCookies(): Promise<AdminSession | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}
