import pool from "../config/database.js";

export async function getBranches({ onlyActive }) {
  const sql = onlyActive
    ? "SELECT * FROM branches WHERE is_active = TRUE ORDER BY is_main DESC, id"
    : "SELECT * FROM branches ORDER BY is_main DESC, id";
  const result = await pool.query(sql);
  return result.rows;
}

export async function getBranchById(id) {
  const result = await pool.query("SELECT * FROM branches WHERE id = $1", [id]);
  return result.rows[0];
}

export async function createBranch({ name, address, maps_url, phone, is_main }) {
  try {
    const result = await pool.query(
      `INSERT INTO branches (name, address, maps_url, phone, is_main)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name.trim(), address.trim(), maps_url || null, phone || null, is_main === true]
    );
    return result.rows[0];
  } catch (err) {
    if (err.code === "23505") {
      const e = new Error("Nama cabang sudah dipakai");
      e.status = 409;
      throw e;
    }
    throw err;
  }
}

export async function updateBranch(id, data) {
  const allowed = ["name", "address", "maps_url", "phone", "is_main", "is_active"];
  const fields = [];
  const values = [];

  for (const key of allowed) {
    if (data[key] !== undefined) {
      values.push(data[key]);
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
      `UPDATE branches SET ${fields.join(", ")} WHERE id = $${values.length} RETURNING *`,
      values
    );
    return result.rows[0];
  } catch (err) {
    if (err.code === "23505") {
      const e = new Error("Nama cabang sudah dipakai");
      e.status = 409;
      throw e;
    }
    throw err;
  }
}

export async function deleteBranch(id) {
  try {
    const result = await pool.query("DELETE FROM branches WHERE id = $1 RETURNING id", [id]);
    return result.rows[0];
  } catch (err) {
    if (err.code === "23503") {
      const e = new Error("Cabang sudah dipakai data lain. Nonaktifkan saja (is_active = false)");
      e.status = 409;
      throw e;
    }
    throw err;
  }
}