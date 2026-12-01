
import bcrypt from "bcryptjs";
import pool from "../config/database.js";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const rl = readline.createInterface({ input, output });

async function createAdmin() {
  try {
    console.log("=== PEMBUATAN ADMIN NAILAH JAYA ===");

    const name = (await rl.question("Nama admin: ")).trim();
    const email = (await rl.question("Email admin: "))
      .trim()
      .toLowerCase();
    const password = await rl.question("Password admin: ");
    const phone = (await rl.question("Nomor telepon (boleh kosong): ")).trim();

    if (!name || !email || !password) {
      throw new Error("Nama, email, dan password wajib diisi.");
    }

    if (password.length < 8) {
      throw new Error("Password minimal 8 karakter.");
    }

    const existing = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );

    if (existing.rows.length > 0) {
      throw new Error("Email tersebut sudah terdaftar.");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users
        (name, email, password_hash, phone, role, is_active)
       VALUES ($1, $2, $3, $4, 'admin', true)
       RETURNING id, name, email, phone, role, is_active`,
      [name, email, passwordHash, phone || null]
    );

    console.log("\nAdmin berhasil dibuat:");
    console.table(result.rows);
  } catch (error) {
    console.error("\nGagal membuat admin:", error.message);
    process.exitCode = 1;
  } finally {
    rl.close();
    await pool.end();
  }
}

createAdmin();
