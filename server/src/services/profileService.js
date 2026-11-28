import bcrypt from "bcryptjs";
import pool from "../config/database.js";

export async function getProfile(userId) {
  const result = await pool.query(
    "SELECT id, name, email, phone, role, created_at, updated_at FROM users WHERE id = $1",
    [userId]
  );
  return result.rows[0];
}

export async function updateProfile(userId, { name, phone, password, current_password }) {
  const fields = [];
  const values = [];

  if (name !== undefined) {
    values.push(name.trim());
    fields.push(`name = $${values.length}`);
  }
  if (phone !== undefined) {
    values.push(phone || null);
    fields.push(`phone = $${values.length}`);
  }
  if (password !== undefined) {
    const found = await pool.query("SELECT password_hash FROM users WHERE id = $1", [userId]);
    const ok = found.rows[0] && (await bcrypt.compare(current_password, found.rows[0].password_hash));
    if (!ok) {
      const e = new Error("Password lama salah");
      e.status = 400;
      throw e;
    }
    values.push(await bcrypt.hash(password, 10));
    fields.push(`password_hash = $${values.length}`);
  }

  if (fields.length === 0) {
    const e = new Error("Tidak ada data yang diubah");
    e.status = 400;
    throw e;
  }

  fields.push("updated_at = NOW()");
  values.push(userId);

  const result = await pool.query(
    `UPDATE users SET ${fields.join(", ")} WHERE id = $${values.length}
     RETURNING id, name, email, phone, role, created_at, updated_at`,
    values
  );
  return result.rows[0];
}