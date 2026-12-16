import mysql from "mysql2/promise";

import { hashPassword } from "./password.server";

/**
 * One connection pool per server process. Configure with DATABASE_URL
 * (mysql://user:password@host:3306/database) or with DB_HOST, DB_PORT, DB_USER,
 * DB_PASSWORD and DB_NAME, as hPanel shows them.
 */
function createPool() {
  const env = process.env;
  const common = {
    connectionLimit: 5,
    timezone: "Z",
    dateStrings: false,
    charset: "utf8mb4",
  } as const;
  if (env["DATABASE_URL"]) return mysql.createPool({ uri: env["DATABASE_URL"], ...common });
  const missing = ["DB_USER", "DB_PASSWORD", "DB_NAME"].filter((k) => !env[k]);
  if (missing.length)
    throw new Error(`Banco não configurado: defina ${missing.join(", ")} ou DATABASE_URL.`);
  return mysql.createPool({
    host: env["DB_HOST"] || "localhost",
    port: Number(env["DB_PORT"] || 3306),
    user: env["DB_USER"] ?? "",
    password: env["DB_PASSWORD"] ?? "",
    database: env["DB_NAME"] ?? "",
    ...common,
  });
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS applications (
    id CHAR(36) NOT NULL PRIMARY KEY,
    token CHAR(64) NOT NULL,
    payload LONGTEXT NOT NULL,
    stage VARCHAR(20) NOT NULL,
    status VARCHAR(40) NOT NULL,
    created DATETIME(3) NOT NULL,
    updated DATETIME(3) NOT NULL,
    sales_stage VARCHAR(60) NOT NULL DEFAULT 'Novo contato',
    furthest INT NOT NULL DEFAULT 0,
    hidden_from_board TINYINT(1) NOT NULL DEFAULT 0,
    archived_at DATETIME(3) NULL,
    KEY applications_updated_idx (updated, id),
    KEY applications_archived_idx (archived_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS funnel_views (
    \`key\` VARCHAR(80) NOT NULL PRIMARY KEY,
    visit CHAR(36) NOT NULL,
    step VARCHAR(20) NOT NULL,
    sequence BIGINT NOT NULL,
    touched DATETIME(3) NOT NULL,
    KEY funnel_views_visit_idx (visit)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS landing_settings (
    \`key\` VARCHAR(60) NOT NULL PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at DATETIME(3) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS admins (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at DATETIME(3) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS admin_sessions (
    id CHAR(64) NOT NULL PRIMARY KEY,
    admin_id INT NOT NULL,
    expires_at DATETIME(3) NOT NULL,
    KEY admin_sessions_admin_idx (admin_id),
    CONSTRAINT admin_sessions_admin_fk FOREIGN KEY (admin_id) REFERENCES admins (id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `INSERT IGNORE INTO landing_settings (\`key\`, value, updated_at) VALUES ('video_url', '', UTC_TIMESTAMP(3))`,
];

let ready: Promise<mysql.Pool> | undefined;

/** Creates the tables on first use, and the first admin from ADMIN_EMAIL / ADMIN_PASSWORD. */
async function init(): Promise<mysql.Pool> {
  const pool = createPool();
  for (const sql of SCHEMA) await pool.query(sql);
  const email = (process.env["ADMIN_EMAIL"] ?? "").trim().toLowerCase();
  const password = process.env["ADMIN_PASSWORD"] ?? "";
  if (email && password.length >= 8) {
    const [rows] = await pool.query<mysql.RowDataPacket[]>(
      "SELECT id FROM admins WHERE email = ?",
      [email],
    );
    if (!rows.length)
      await pool.query(
        "INSERT INTO admins (email, password_hash, created_at) VALUES (?, ?, UTC_TIMESTAMP(3))",
        [email, await hashPassword(password)],
      );
  }
  return pool;
}

export function db(): Promise<mysql.Pool> {
  ready ??= init().catch((error: unknown) => {
    ready = undefined;
    throw error;
  });
  return ready;
}

export type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
