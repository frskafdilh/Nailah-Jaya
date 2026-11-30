import pool from "../config/database.js";

export async function getPackages({ onlyActive }) {
  const sql = onlyActive
    ? "SELECT * FROM packages WHERE is_active = TRUE ORDER BY duration_days"
    : "SELECT * FROM packages ORDER BY duration_days";
  const result = await pool.query(sql);
  return result.rows;
}

export async function getPackageById(id) {
  const result = await pool.query("SELECT * FROM packages WHERE id = $1", [id]);
  return result.rows[0];
}

export async function createPackage({ code, name, duration_days, price, description }) {
  try {
    const result = await pool.query(
      `INSERT INTO packages (code, name, duration_days, price, description)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [String(code).toUpperCase(), name.trim(), duration_days, price, description || null]
    );
    return result.rows[0];
  } catch (err) {
    if (err.code === "23505") {
      const e = new Error("Kode paket sudah dipakai");
      e.status = 409;
      throw e;
    }
    throw err;
  }
}

export async function updatePackage(id, data) {
  const allowed = ["code", "name", "duration_days", "price", "description", "is_active"];
  const fields = [];
  const values = [];

  for (const key of allowed) {
    if (data[key] !== undefined) {
      values.push(key === "code" ? String(data[key]).toUpperCase() : data[key]);
      fields.push(`${key} = $${values.length}`);
    }
  }
  if (fields.length === 0) {
    const e = new Error("Tidak ada data yang diubah");
    e.status = 400;
    throw e;
  }

  values.push(id);
  try {
    const result = await pool.query(
      `UPDATE packages SET ${fields.join(", ")} WHERE id = $${values.length} RETURNING *`,
      values
    );
    return result.rows[0];
  } catch (err) {
    if (err.code === "23505") {
      const e = new Error("Kode paket sudah dipakai");
      e.status = 409;
      throw e;
    }
    throw err;
  }
}

export async function deletePackage(id) {
  try {
    const result = await pool.query("DELETE FROM packages WHERE id = $1 RETURNING id", [id]);
    return result.rows[0];
  } catch (err) {
    if (err.code === "23503") {
      const e = new Error("Paket sudah dipakai data lain. Nonaktifkan saja (is_active = false)");
      e.status = 409;
      throw e;
    }
    throw err;
  }
}