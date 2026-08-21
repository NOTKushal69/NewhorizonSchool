// Creates (or updates) the admin account used to log in at /admin/login.
// Run after setting DB_* and ADMIN_* in your .env file:
//
//   npm run seed:admin
//
// Safe to re-run: it upserts by email, so re-running with a new
// ADMIN_PASSWORD effectively resets the password.

import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

async function main() {
  const {
    DB_HOST,
    DB_PORT,
    DB_USER,
    DB_PASSWORD,
    DB_NAME,
    ADMIN_NAME,
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
  } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error(
      "Set ADMIN_EMAIL and ADMIN_PASSWORD (and optionally ADMIN_NAME) in your .env file before seeding."
    );
    process.exit(1);
  }

  if (ADMIN_PASSWORD.length < 8) {
    console.error("ADMIN_PASSWORD should be at least 8 characters.");
    process.exit(1);
  }

  const connection = await mysql.createConnection({
    host: DB_HOST || "localhost",
    port: Number(DB_PORT) || 3306,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
  });

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  const name = ADMIN_NAME || "Administrator";
  const email = ADMIN_EMAIL.trim().toLowerCase();

  await connection.query(
    `INSERT INTO admins (name, email, password_hash)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash)`,
    [name, email, passwordHash]
  );

  console.log("Admin account ready:");
  console.log(`  email:    ${email}`);
  console.log(`  password: (the value of ADMIN_PASSWORD in your .env file)`);
  console.log("Log in at /admin/login");

  await connection.end();
}

main().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
