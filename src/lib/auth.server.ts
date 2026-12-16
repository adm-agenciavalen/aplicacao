import { createHash, randomBytes } from "node:crypto";

import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";

import { db, type RowDataPacket } from "./db.server";
import { verifyPassword } from "./password.server";

export const SESSION_COOKIE = "valen_session";
const SESSION_DAYS = 30;

export interface AdminAccount {
  id: number;
  email: string;
}

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

/** The signed-in team account for this request, or null. Only the token's hash is stored. */
export async function currentAdmin(): Promise<AdminAccount | null> {
  const token = getCookie(SESSION_COOKIE);
  if (!token || token.length > 100) return null;
  const pool = await db();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT a.id, a.email FROM admin_sessions s JOIN admins a ON a.id = s.admin_id
     WHERE s.id = ? AND s.expires_at > UTC_TIMESTAMP(3)`,
    [sha256(token)],
  );
  const row = rows[0];
  return row ? { id: Number(row["id"]), email: String(row["email"]) } : null;
}

export async function signIn(email: string, password: string): Promise<boolean> {
  const pool = await db();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, password_hash FROM admins WHERE email = ?",
    [email.trim().toLowerCase()],
  );
  const row = rows[0];
  // Same work whether or not the e-mail exists, so timing does not reveal accounts.
  const valid = await verifyPassword(
    password,
    row ? String(row["password_hash"]) : "scrypt$00000000000000000000000000000000$00",
  );
  if (!row || !valid) {
    await new Promise((r) => setTimeout(r, 400));
    return false;
  }
  const token = randomBytes(32).toString("base64url");
  await pool.query("DELETE FROM admin_sessions WHERE expires_at <= UTC_TIMESTAMP(3)");
  await pool.query(
    `INSERT INTO admin_sessions (id, admin_id, expires_at)
     VALUES (?, ?, UTC_TIMESTAMP(3) + INTERVAL ${SESSION_DAYS} DAY)`,
    [sha256(token), row["id"]],
  );
  setCookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env["NODE_ENV"] === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  return true;
}

export async function signOut() {
  const token = getCookie(SESSION_COOKIE);
  if (token) {
    const pool = await db();
    await pool.query("DELETE FROM admin_sessions WHERE id = ?", [sha256(token)]);
  }
  deleteCookie(SESSION_COOKIE, { path: "/" });
}
