import pool from "../config/database.js";

export async function getDashboardSummary() {
  const revenueResult = await pool.query(
    `SELECT COALESCE(SUM(amount), 0) AS total_revenue 
     FROM payments 
     WHERE verification_status = 'terverifikasi'`
  );
  const totalRevenue = Number(revenueResult.rows[0].total_revenue);

  const studentsResult = await pool.query(
    `SELECT COUNT(DISTINCT student_id) AS total_students 
     FROM registrations 
     WHERE status = 'diterima' AND is_access_blocked = false`
  );
  const totalStudents = Number(studentsResult.rows[0].total_students);

  const totalPendaftarResult = await pool.query(`SELECT COUNT(*) AS total FROM registrations`);
  const totalPendaftar = Number(totalPendaftarResult.rows[0].total);

  const paymentStatsResult = await pool.query(
    `SELECT 
        COUNT(CASE WHEN payment_status = 'dp' THEN 1 END) AS dp_count,
        COUNT(CASE WHEN payment_status = 'lunas' THEN 1 END) AS lunas_count
     FROM payments 
     WHERE verification_status = 'terverifikasi'`
  );
  const dpCount = Number(paymentStatsResult.rows[0].dp_count);
  const lunasCount = Number(paymentStatsResult.rows[0].lunas_count);

  const dpStudentsResult = await pool.query(
    `SELECT 
        r.id AS registration_id,
        u.name AS student_name,
        p.price AS package_price,
        COALESCE(SUM(pay.amount), 0) AS total_paid,
        (p.price - COALESCE(SUM(pay.amount), 0)) AS remaining
     FROM registrations r
     JOIN users u ON r.student_id = u.id
     JOIN packages p ON r.package_id = p.id
     LEFT JOIN payments pay ON pay.registration_id = r.id AND pay.verification_status = 'terverifikasi'
     WHERE r.status = 'diterima'
     GROUP BY r.id, u.name, p.price
     HAVING COALESCE(SUM(pay.amount), 0) > 0 
        AND COALESCE(SUM(pay.amount), 0) < p.price
     ORDER BY u.name ASC`
  );

  const monthlyRegsResult = await pool.query(
    `SELECT 
        EXTRACT(YEAR FROM registered_at) AS year,
        EXTRACT(MONTH FROM registered_at) AS month,
        COUNT(*) AS total
     FROM registrations
     GROUP BY year, month
     ORDER BY year ASC, month ASC`
  );

  const recentRegsResult = await pool.query(
    `SELECT r.id, r.status, r.registered_at,
            u.name AS student_name, p.name AS package_name, b.name AS branch_name
     FROM registrations r
     JOIN users u ON r.student_id = u.id
     JOIN packages p ON r.package_id = p.id
     JOIN branches b ON r.branch_id = b.id
     ORDER BY r.registered_at DESC
     LIMIT 5`
  );

  const todaySchedulesResult = await pool.query(
    `SELECT s.id, s.title, s.start_time, s.end_time, s.status,
            i.name AS instructor_name, b.name AS branch_name,
            u.name AS student_name
     FROM schedules s
     JOIN registrations r ON s.registration_id = r.id
     LEFT JOIN users i ON s.instructor_id = i.id
     LEFT JOIN branches b ON s.branch_id = b.id
     LEFT JOIN users u ON r.student_id = u.id
     WHERE s.schedule_date = (NOW() AT TIME ZONE 'Asia/Jakarta')::date
     ORDER BY s.start_time ASC`
  );

  return {
    total_revenue: totalRevenue,
    total_students: totalStudents,
    total_pendaftar: totalPendaftar,
    payment_stats: {
      dp: dpCount,
      lunas: lunasCount
    },
    students_with_dp: dpStudentsResult.rows, // Data untuk Card DP
    monthly_registrations: monthlyRegsResult.rows, // Data untuk Grafik
    recent_registrations: recentRegsResult.rows,
    today_schedules: todaySchedulesResult.rows,
  };
}