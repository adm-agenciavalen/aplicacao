// Cria ou atualiza o acesso de alguém da equipe ao painel /admin.
// Uso: node scripts/create-admin.mjs email@dominio.com "senha"
// Lê a mesma configuração de banco do app (DB_* ou DATABASE_URL, também de um arquivo .env).
import { randomBytes, scrypt } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import mysql from "mysql2/promise";

if (existsSync(".env"))
  for (const line of readFileSync(".env", "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
  }

const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.error('Uso: node scripts/create-admin.mjs email@dominio.com "senha com 8+ caracteres"');
  process.exit(1);
}

const salt = randomBytes(16);
const key = await new Promise((ok, fail) =>
  scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 }, (e, k) => (e ? fail(e) : ok(k))),
);
const hash = `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;

const env = process.env;
const conn = env.DATABASE_URL
  ? await mysql.createConnection(env.DATABASE_URL)
  : await mysql.createConnection({
      host: env.DB_HOST || "localhost",
      port: Number(env.DB_PORT || 3306),
      user: env.DB_USER,
      password: env.DB_PASSWORD,
      database: env.DB_NAME,
    });
await conn.query(
  `INSERT INTO admins (email, password_hash, created_at) VALUES (?, ?, UTC_TIMESTAMP(3))
   ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
  [email.trim().toLowerCase(), hash],
);
// Ao trocar a senha, encerra as sessões abertas dessa pessoa.
await conn.query(
  "DELETE s FROM admin_sessions s JOIN admins a ON a.id = s.admin_id WHERE a.email = ?",
  [email.trim().toLowerCase()],
);
await conn.end();
console.log(`Acesso pronto para ${email.trim().toLowerCase()}.`);
