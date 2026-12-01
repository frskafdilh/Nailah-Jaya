
import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  ClipboardList,
  CreditCard,
  UserRound,
  LogOut,
  Bell,
  ArrowLeft,
  CheckCircle,
  Clock,
  MapPin,
  Mail,
  Eye,
  FolderPlus,
  Pencil,
  X,
  Save,
  ClipboardCheck,
  RefreshCw,
} from "lucide-react";

import logo from "../../assets/logo.png";
import { apiRequest } from "../../services/api";
import "../../styles/student.css";
import "../../styles/mitra.css";

const menu = [
  { label: "Dashboard", to: "/dashboard-admin", icon: LayoutDashboard },
  { label: "Data Siswa", page: "siswa", icon: Users },
  { label: "Jadwal", page: "jadwal", icon: CalendarDays },
  { label: "Pembayaran", page: "pembayaran", icon: CreditCard },
  { label: "Rekap Absensi", page: "absensi", icon: ClipboardList },
  { label: "Profil", page: "profil", icon: UserRound },
];

const pageTitles = {
  siswa: "Data Siswa",
  jadwal: "Jadwal Mengajar",
  pembayaran: "Riwayat Pembayaran",
  absensi: "Rekap Absensi",
  profil: "Profil Admin",
};

const pageDescriptions = {
  siswa: "Data siswa dengan pendaftaran yang telah diterima",
  jadwal: "Kelola jadwal latihan siswa",
  pembayaran: "Transaksi pembayaran siswa",
  absensi: "Rekap kehadiran siswa",
  profil: "Informasi akun admin Anda",
};

const attendanceLabels = {
  hadir: "Hadir",
  izin: "Izin",
  sakit: "Sakit",
  alpha: "Alpha",
  belum_diisi: "Belum Diisi",
};

function getArray(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  return [];
}

function formatDate(date) {
  if (!date) return "-";

  const value = String(date).slice(0, 10);

  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getDayName(date) {
  if (!date) return "";

  const day = new Date(`${String(date).slice(0, 10)}T00:00:00`)
    .toLocaleDateString("id-ID", { weekday: "long" });

  return day.charAt(0).toUpperCase() + day.slice(1);
}

function formatTime(time) {
  if (!time) return "-";
  return String(time).slice(0, 5).replace(":", ".");
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
}

function getStudentName(registration) {
  return (
    registration.student_name ||
    registration.name ||
    registration.nama ||
    registration.user_name ||
    "-"
  );
}

function getRegistrationId(registration) {
  return registration.id ?? registration.registration_id;
}

function getRegistrationStudentId(registration) {
  return registration.student_id ?? registration.user_id;
}

function AdminDetail() {
  const { page } = useParams();
  const navigate = useNavigate();

  const activePage = page || "siswa";
  const currentUser = getUser();

  const [students, setStudents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [payments, setPayments] = useState([]);
  const [attendance, setAttendance] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [editingScheduleId, setEditingScheduleId] = useState(null);
  const [savingSchedule, setSavingSchedule] = useState(false);

  const [scheduleForm, setScheduleForm] = useState({
    registration_id: "",
    schedule_date: "",
    start_time: "",
    end_time: "",
    title: "",
    notes: "",
  });

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        apiRequest("/registrations?status=diterima&limit=100"),
        apiRequest("/schedules"),
        apiRequest("/payments"),
        apiRequest("/attendance"),
      ]);

      const registrationResult = results[0];
      const scheduleResult = results[1];
      const paymentResult = results[2];
      const attendanceResult = results[3];

      if (registrationResult.status === "fulfilled") {
        const registrationData = getArray(registrationResult.value);
        setRegistrations(registrationData);
        setStudents(registrationData);
      } else {
        setRegistrations([]);
        setStudents([]);
      }

      if (scheduleResult.status === "fulfilled") {
        setSchedules(getArray(scheduleResult.value));
      } else {
        setSchedules([]);
      }

      if (paymentResult.status === "fulfilled") {
        setPayments(getArray(paymentResult.value));
      } else {
        setPayments([]);
      }

      if (attendanceResult.status === "fulfilled") {
        setAttendance(getArray(attendanceResult.value));
      } else {
        setAttendance([]);
      }

      const failedRequests = results
        .map((result, index) =>
          result.status === "rejected"
            ? ["pendaftaran", "jadwal", "pembayaran", "absensi"][index]
            : null
        )
        .filter(Boolean);

      if (failedRequests.length > 0) {
        setError(
          `Gagal mengambil data: ${failedRequests.join(", ")}. Periksa koneksi atau endpoint backend.`
        );
      }
    } catch (err) {
      setError(err.message || "Gagal mengambil data dari server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetScheduleForm = () => {
    setScheduleForm({
      registration_id: "",
      schedule_date: "",
      start_time: "",
      end_time: "",
      title: "",
      notes: "",
    });

    setEditingScheduleId(null);
    setShowScheduleForm(false);
  };

  const handleScheduleChange = (e) => {
    const { name, value } = e.target;

    setScheduleForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const registration = registrations.find(
      (item) =>
        String(getRegistrationId(item)) ===
        String(scheduleForm.registration_id)
    );

    if (!registration) {
      setError("Pilih pendaftaran siswa yang valid.");
      return;
    }

    const instructorId = currentUser.id;
    const branchId = registration.branch_id;

    if (!instructorId) {
      setError("ID admin tidak ditemukan. Silakan login ulang.");
      return;
    }

    if (!branchId) {
      setError("ID cabang pada data pendaftaran tidak ditemukan.");
      return;
    }

    const payload = {
      registration_id: Number(scheduleForm.registration_id),
      instructor_id: Number(instructorId),
      branch_id: Number(branchId),
      schedule_date: scheduleForm.schedule_date,
      start_time: scheduleForm.start_time,
      end_time: scheduleForm.end_time,
      title: scheduleForm.title || null,
      notes: scheduleForm.notes || null,
    };

    setSavingSchedule(true);

    try {
      if (editingScheduleId) {
        const existingSchedule = schedules.find(
          (item) => item.id === editingScheduleId
        );

        const updatePayload = {
          schedule_date: payload.schedule_date,
          start_time: payload.start_time,
          end_time: payload.end_time,
          title: payload.title,
          notes: payload.notes,
          instructor_id: payload.instructor_id,
        };

        await apiRequest(`/schedules/${editingScheduleId}`, {
          method: "PUT",
          body: JSON.stringify(updatePayload),
        });

        setSuccess("Jadwal berhasil diperbarui.");
      } else {
        await apiRequest("/schedules", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setSuccess("Jadwal berhasil ditambahkan.");
      }

      resetScheduleForm();
      await loadData();
    } catch (err) {
      setError(err.message || "Gagal menyimpan jadwal.");
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleEditSchedule = (schedule) => {
    setScheduleForm({
      registration_id: String(schedule.registration_id || ""),
      schedule_date: String(schedule.schedule_date || "").slice(0, 10),
      start_time: String(schedule.start_time || "").slice(0, 5),
      end_time: String(schedule.end_time || "").slice(0, 5),
      title: schedule.title || "",
      notes: schedule.notes || "",
    });

    setEditingScheduleId(schedule.id);
    setShowScheduleForm(true);
    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddAttendance = (schedule) => {
    navigate("/admin/absensi", {
      state: {
        scheduleId: schedule.id,
        scheduleDate: schedule.schedule_date,
      },
    });
  };

  const totalVerified = payments
    .filter((payment) => payment.verification_status === "terverifikasi")
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);

  const totalPresent = attendance.filter(
    (item) => item.status === "hadir"
  ).length;

  const attendanceRate =
    attendance.length > 0
      ? Math.round((totalPresent / attendance.length) * 100)
      : 0;

  const renderContent = () => {
    if (loading) {
      return <p className="sd-empty">Memuat data dari server...</p>;
    }

    switch (activePage) {
      case "siswa":
        return (
          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Daftar Siswa</h2>
              <p>
                Total {students.length} pendaftaran yang telah diterima
              </p>
            </div>

            {students.length === 0 ? (
              <p className="sd-empty">Belum ada data pendaftaran siswa.</p>
            ) : (
              <div className="sd-table-wrap">
                <table className="sd-table">
                  <thead>
                    <tr>
                      <th>Nama Siswa</th>
                      <th>Paket</th>
                      <th>Cabang</th>
                      <th>Status Pendaftaran</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((student) => (
                      <tr key={getRegistrationId(student)}>
                        <td>{getStudentName(student)}</td>
                        <td>
                          {student.package_name ||
                            student.package ||
                            "-"}
                        </td>
                        <td>{student.branch_name || "-"}</td>
                        <td>
                          <span className="sd-badge sd-badge--success">
                            {student.status || "diterima"}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="sd-btn-icon"
                            title="Lihat detail pendaftaran"
                            aria-label="Lihat detail pendaftaran"
                            onClick={() =>
                              navigate("/dashboard-admin")
                            }
                          >
                            <Eye size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );

      case "jadwal":
        return (
          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Jadwal Mengajar</h2>
              <p>Daftar jadwal latihan siswa</p>
            </div>

            <div className="sd-schedule-toolbar">
              <p>{schedules.length} jadwal latihan</p>

              <button
                type="button"
                className="sd-schedule-add-btn"
                onClick={() => {
                  if (showScheduleForm) {
                    resetScheduleForm();
                  } else {
                    setError("");
                    setSuccess("");
                    setShowScheduleForm(true);
                  }
                }}
              >
                {showScheduleForm ? (
                  <X size={17} />
                ) : (
                  <FolderPlus size={17} />
                )}
                {showScheduleForm ? "Tutup Form" : "Tambah Jadwal"}
              </button>
            </div>

            {showScheduleForm && (
              <form
                className="sd-schedule-form"
                onSubmit={handleScheduleSubmit}
              >
                <h3>
                  {editingScheduleId
                    ? "Edit Jadwal Latihan"
                    : "Tambah Jadwal Latihan"}
                </h3>

                <div className="sd-schedule-form__grid">
                  <div className="sd-form-field sd-form-field--full">
                    <label htmlFor="scheduleRegistration">
                      Siswa dan Pendaftaran
                    </label>

                    <select
                      id="scheduleRegistration"
                      name="registration_id"
                      value={scheduleForm.registration_id}
                      onChange={handleScheduleChange}
                      required
                      disabled={Boolean(editingScheduleId)}
                    >
                      <option value="">Pilih siswa</option>

                      {registrations.map((registration) => (
                        <option
                          key={getRegistrationId(registration)}
                          value={getRegistrationId(registration)}
                        >
                          {getStudentName(registration)} -{" "}
                          {registration.package_name ||
                            registration.package ||
                            "Paket"}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sd-form-field">
                    <label htmlFor="scheduleDate">
                      Tanggal Latihan
                    </label>
                    <input
                      id="scheduleDate"
                      type="date"
                      name="schedule_date"
                      value={scheduleForm.schedule_date}
                      onChange={handleScheduleChange}
                      required
                    />
                  </div>

                  <div className="sd-form-field">
                    <label htmlFor="scheduleTitle">
                      Judul Jadwal
                    </label>
                    <input
                      id="scheduleTitle"
                      type="text"
                      name="title"
                      placeholder="Contoh: Latihan dasar"
                      value={scheduleForm.title}
                      onChange={handleScheduleChange}
                    />
                  </div>

                  <div className="sd-form-field">
                    <label htmlFor="scheduleStart">
                      Waktu Mulai
                    </label>
                    <input
                      id="scheduleStart"
                      type="time"
                      name="start_time"
                      value={scheduleForm.start_time}
                      onChange={handleScheduleChange}
                      required
                    />
                  </div>

                  <div className="sd-form-field">
                    <label htmlFor="scheduleEnd">
                      Waktu Selesai
                    </label>
                    <input
                      id="scheduleEnd"
                      type="time"
                      name="end_time"
                      value={scheduleForm.end_time}
                      onChange={handleScheduleChange}
                      required
                    />
                  </div>

                  <div className="sd-form-field sd-form-field--full">
                    <label htmlFor="scheduleNotes">Catatan</label>
                    <input
                      id="scheduleNotes"
                      type="text"
                      name="notes"
                      placeholder="Catatan tambahan (opsional)"
                      value={scheduleForm.notes}
                      onChange={handleScheduleChange}
                    />
                  </div>
                </div>

                <div className="sd-schedule-form__actions">
                  <button
                    type="button"
                    className="sd-schedule-cancel-btn"
                    onClick={resetScheduleForm}
                    disabled={savingSchedule}
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className="sd-schedule-save-btn"
                    disabled={savingSchedule}
                  >
                    <Save size={16} />
                    {savingSchedule
                      ? "Menyimpan..."
                      : editingScheduleId
                        ? "Simpan Perubahan"
                        : "Simpan Jadwal"}
                  </button>
                </div>
              </form>
            )}

            {schedules.length === 0 ? (
              <p className="sd-empty">Belum ada jadwal latihan.</p>
            ) : (
              schedules.map((item) => (
                <div className="sd-schedule-card" key={item.id}>
                  <div className="sd-schedule-card__date">
                    <CalendarDays size={24} />
                  </div>

                  <div className="sd-schedule-card__content">
                    <h3>
                      {getDayName(item.schedule_date)},{" "}
                      {formatDate(item.schedule_date)}
                    </h3>

                    <p>
                      <Clock size={15} />
                      {formatTime(item.start_time)} -{" "}
                      {formatTime(item.end_time)}
                    </p>

                    <p>
                      <Users size={15} />
                      {item.student_name || "-"}
                    </p>

                    <p>
                      <UserRound size={15} />
                      {item.instructor_name || "-"}
                    </p>

                    <p>
                      <MapPin size={15} />
                      {item.branch_name || "-"}
                    </p>

                    {item.title && <p>{item.title}</p>}
                  </div>

                  <div className="sd-schedule-card__actions">
                    <button
                      type="button"
                      className="sd-btn-icon"
                      title="Edit jadwal"
                      aria-label="Edit jadwal"
                      onClick={() => handleEditSchedule(item)}
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      className="sd-schedule-attendance-btn"
                      onClick={() => handleAddAttendance(item)}
                    >
                      <ClipboardCheck size={15} />
                      Lihat Presensi
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        );

      case "pembayaran":
        return (
          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Transaksi Pembayaran</h2>
              <p>Riwayat pembayaran siswa dari database</p>
            </div>

            <div className="sd-summary-grid">
              <div className="sd-summary-card">
                <span>Total Transaksi</span>
                <strong>{payments.length}</strong>
              </div>

              <div className="sd-summary-card">
                <span>Total Pendapatan Terverifikasi</span>
                <strong style={{ color: "var(--sd-green)" }}>
                  {formatCurrency(totalVerified)}
                </strong>
              </div>
            </div>

            {payments.length === 0 ? (
              <p className="sd-empty">Belum ada transaksi pembayaran.</p>
            ) : (
              <div className="sd-table-wrap">
                <table className="sd-table">
                  <thead>
                    <tr>
                      <th>Tanggal</th>
                      <th>Siswa</th>
                      <th>Paket</th>
                      <th>Metode</th>
                      <th>Jumlah</th>
                      <th>Status Verifikasi</th>
                    </tr>
                  </thead>

                  <tbody>
                    {payments.map((payment) => (
                      <tr key={payment.id}>
                        <td>{formatDate(payment.paid_at)}</td>
                        <td>{payment.student_name || "-"}</td>
                        <td>{payment.package_name || "-"}</td>
                        <td>{payment.payment_type || "-"}</td>
                        <td>{formatCurrency(payment.amount)}</td>
                        <td>
                          <span
                            className={`sd-badge ${
                              payment.verification_status ===
                              "terverifikasi"
                                ? "sd-badge--success"
                                : "sd-badge--warning"
                            }`}
                          >
                            {payment.verification_status || "pending"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );

      case "absensi":
        return (
          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Rekap Absensi Siswa</h2>
              <p>Catatan kehadiran dari database</p>
            </div>

            <div className="sd-summary-grid">
              <div className="sd-summary-card">
                <span>Total Catatan Absensi</span>
                <strong>{attendance.length}</strong>
              </div>

              <div className="sd-summary-card">
                <span>Tingkat Kehadiran</span>
                <strong style={{ color: "var(--sd-green)" }}>
                  {attendanceRate}%
                </strong>
              </div>
            </div>

            {attendance.length === 0 ? (
              <p className="sd-empty">Belum ada data presensi.</p>
            ) : (
              <div className="sd-table-wrap">
                <table className="sd-table">
                  <thead>
                    <tr>
                      <th>Tanggal</th>
                      <th>Siswa</th>
                      <th>Jadwal</th>
                      <th>Instruktur</th>
                      <th>Status Kehadiran</th>
                    </tr>
                  </thead>

                  <tbody>
                    {attendance.map((item) => (
                      <tr key={item.id}>
                        <td>{formatDate(item.schedule_date)}</td>
                        <td>{item.student_name || "-"}</td>
                        <td>{item.schedule_title || "-"}</td>
                        <td>{item.instructor_name || "-"}</td>
                        <td>
                          <span
                            className={`sd-badge ${
                              item.status === "hadir"
                                ? "sd-badge--success"
                                : "sd-badge--warning"
                            }`}
                          >
                            {attendanceLabels[item.status] ||
                              item.status ||
                              "-"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );

      case "profil":
        return (
          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Informasi Akun Admin</h2>
              <p>Informasi akun yang sedang login</p>
            </div>

            <div className="sd-profile">
              <div
                className="sd-topbar__initial"
                style={{
                  width: "60px",
                  height: "60px",
                  fontSize: "22px",
                }}
              >
                {(currentUser.name || "A").charAt(0).toUpperCase()}
              </div>

              <div>
                <h3>{currentUser.name || "Nama tidak tersedia"}</h3>
                <span>{currentUser.role || "Admin"}</span>
              </div>
            </div>

            <div className="sd-profile-grid">
              <div className="sd-info">
                <p>Email</p>
                <strong>
                  <Mail size={15} />
                  {currentUser.email || "-"}
                </strong>
              </div>

              <div className="sd-info">
                <p>Nomor Telepon</p>
                <strong>
                  {currentUser.phone || currentUser.phone_number || "-"}
                </strong>
              </div>

              <div className="sd-info">
                <p>Cabang</p>
                <strong>
                  <MapPin size={15} />
                  {currentUser.branch_name || "-"}
                </strong>
              </div>

              <div className="sd-info">
                <p>Status Akun</p>
                <strong>
                  <CheckCircle size={15} />
                  Akun login
                </strong>
              </div>
            </div>
          </section>
        );

      default:
        return <p className="sd-empty">Halaman tidak ditemukan.</p>;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="sd-layout">
      <aside className="sd-sidebar">
        <div className="sd-sidebar__brand">
          <img src={logo} alt="Logo NAILAH JAYA" />
          <h2>NAILAH JAYA</h2>
        </div>

        <nav className="sd-sidebar__menu">
          {menu.map(({ label, to, page: menuPage, icon: Icon }) => {
            const isActive = menuPage
              ? activePage === menuPage
              : window.location.pathname === to;

            return (
              <Link
                key={label}
                to={to || `/admin/${menuPage}`}
                className={`sd-sidebar__link${
                  isActive ? " is-active" : ""
                }`}
              >
                <Icon size={19} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          className="sd-sidebar__logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>

      <main className="sd-main">
        <header className="sd-topbar">
          <div className="sd-topbar__user">
            <div>
              <h1>{pageTitles[activePage] || "Detail"}</h1>
              <p>{pageDescriptions[activePage] || ""}</p>
            </div>
          </div>

          <div className="sd-topbar__actions">
            <button
              type="button"
              className="sd-topbar__bell"
              aria-label="Muat ulang data"
              title="Muat ulang data"
              onClick={loadData}
            >
              <RefreshCw size={18} />
            </button>

            <div className="sd-topbar__initial">
              {(currentUser.name || "A").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            style={{
              padding: "12px 16px",
              marginBottom: "16px",
              borderRadius: "8px",
              background: "#fff0f0",
              color: "#b42318",
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            style={{
              padding: "12px 16px",
              marginBottom: "16px",
              borderRadius: "8px",
              background: "#ecfdf3",
              color: "#027a48",
            }}
          >
            {success}
          </div>
        )}

        {renderContent()}

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="sd-back"
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          <ArrowLeft size={17} /> Kembali
        </button>
      </main>
    </div>
  );
}

export default AdminDetail;
