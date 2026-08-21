import mysql from "mysql2/promise";

declare global {
  // eslint-disable-next-line no-var
  var _nhMysqlPool: mysql.Pool | undefined;
}

function createPool() {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;

  if (!DB_HOST || !DB_USER || !DB_NAME) {
    throw new Error(
      "Database is not configured. Set DB_HOST, DB_USER, DB_PASSWORD and DB_NAME in your .env file (see .env.example)."
    );
  }

  return mysql.createPool({
    host: DB_HOST,
    port: Number(DB_PORT ?? 3306),
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    maxIdle: 10,
    idleTimeout: 60_000,
    queueLimit: 0,
    // Return DATE/DATETIME columns as plain strings instead of JS Date
    // objects — simplest and avoids timezone surprises.
    dateStrings: true,
  });
}

// Reuse a single pool across hot reloads in dev and across warm serverless
// invocations in prod, instead of opening a new pool per request.
export const pool = globalThis._nhMysqlPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalThis._nhMysqlPool = pool;
}
