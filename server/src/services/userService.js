import pool from "../config/database.js";

export async function listUsers({ role, search, is_active, page, limit }) {
  const where = [];
  const params = [];

  if (role) { params.push(role); where.push(`role = $${params.length}`); }
  if (is_active !== undefined) { params.push(is_active); where.push(`is_active = $${params.length}`); }
  if (search) {
    params.push(`%${search}%`);
    where.push(`(name ILIKE $${params.length} OR email ILIKE $${params.length})`);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const count = await pool.query(`SELECT COUNT(*)::int AS total FROM users ${whereSql}`, params);
  const rows = await pool.query(
    `SELECT id, name, email, phone, role, is_active, created_at
     FROM users ${whereSql}
     ORDER BY name ASC
     LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, (page - 1) * limit]
  );
  return { rows: rows.rows, meta: { page, limit, total: count.rows[0].total } };
}

export async function setUserActive(id, isActive) {
  const result = await pool.query(
    `UPDATE users SET is_active = $1, updated_at = NOW() WHERE id = $2
     RETURNING id, name, email, phone, role, is_active`,
    [isActive, id]
  );
  return result.rows[0];
}