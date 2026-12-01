import { useState } from "react";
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
  Phone,
  Mail,
  Eye,
  FolderPlus,
  Pencil,
  X,
  Save,
  ClipboardCheck,
} from "lucide-react";

import logo from "../../assets/logo.png";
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

const students = [
  {
    id: 1,
    name: "Budi Santoso",
    package: "Paket C",
    branch: "Cabang Pusat",
    status: "Aktif",
    progress: 60,
  },
  {
    id: 2,
    name: "Siti Aminah",
    package: "Paket B",
    branch: "Cabang Utara",
    status: "Aktif",
    progress: 30,
  },
  {
    id: 3,
    name: "Andi Pratama",
    package: "Paket B",
    branch: "Cabang Pusat",
    status: "Selesai",
    progress: 100,
  },
  {
    id: 4,
    name: "Dewi Lestari",
    package: "Paket A",
    branch: "Cabang Selatan",
    status: "Aktif",
    progress: 15,
  },
];

const initialSchedules = [
  {
    id: 1,
    date: "2026-11-30",
    day: "Senin",
    time: "09.00 - 10.00",
    instructor: "Pak Joko",
    student: "Budi Santoso",
    location: "Lapangan Pusat",
  },
  {
    id: 2,
    date: "2026-11-30",
    day: "Senin",
    time: "13.00 - 14.00",
    instructor: "Bu Rina",
    student: "Siti Aminah",
    location: "Lapangan Utara",
  },
  {
    id: 3,
    date: "2026-12-01",
    day: "Selasa",
    time: "10.00 - 11.00",
    instructor: "Pak Joko",
    student: "Dewi Lestari",
    location: "Lapangan Pusat",
  },
];

const payments = [
  {
    date: "28 Nov 2026",
    student: "Budi Santoso",
    desc: "Cicilan 2 Paket C",
    amount: "Rp750.000",
    status: "Lunas",
  },
  {
    date: "27 Nov 2026",
    student: "Siti Aminah",
    desc: "DP Paket B",
    amount: "Rp500.000",
    status: "Lunas",
  },
  {
    date: "25 Nov 2026",
    student: "Dewi Lestari",
    desc: "Pembayaran Paket A",
    amount: "Rp1.200.000",
    status: "Pending",
  },
];

const initialAttendance = [
  {
    id: 1,
    date: "2026-11-28",
    student: "Budi Santoso",
    time: "09.00 - 10.00",
    status: "Hadir",
  },
  {
    id: 2,
    date: "2026-11-28",
    student: "Siti Aminah",
    time: "13.00 - 14.00",
    status: "Hadir",
  },
  {
    id: 3,
    date: "2026-11-27",
    student: "Andi Pratama",
    time: "10.00 - 11.00",
    status: "Izin",
  },
];

const attendanceOptions = [
  "Belum Diisi",
  "Hadir",
  "Izin",
  "Sakit",
  "Tidak Hadir",
];

const adminProfile = {
  name: "Admin Nailah Jaya",
  email: "admin@nailahjaya.com",
  phone: "081234567890",
  branch: "Cabang Pusat",
  role: "Admin / Instruktur",
};

const pageTitles = {
  siswa: "Data Siswa",
  jadwal: "Jadwal Mengajar",
  pembayaran: "Riwayat Pembayaran",
  absensi: "Rekap Absensi",
  profil: "Profil Admin",
};

const pageDescriptions = {
  siswa: "Kelola data siswa yang terdaftar di cabang Anda",
  jadwal: "Kelola jadwal latihan siswa di cabang Anda",
  pembayaran: "Transaksi pembayaran siswa di cabang Anda",
  absensi: "Rekap kehadiran siswa pada jadwal Anda",
  profil: "Informasi akun admin Anda",
};

function formatDate(date) {
  if (!date) return "-";

  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getDayName(date) {
  if (!date) return "";

  const day = new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    weekday: "long",
  });

  return day.charAt(0).toUpperCase() + day.slice(1);
}

function AdminDetail() {
  const { page } = useParams();
  const navigate = useNavigate();

  const activePage = page || "siswa";

  const [schedules, setSchedules] = useState(initialSchedules);
  const [attendance, setAttendance] = useState(initialAttendance);

  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [editingScheduleId, setEditingScheduleId] = useState(null);

  const [scheduleForm, setScheduleForm] = useState({
    student: "",
    date: "",
    time: "",
    instructor: "",
    location: "",
  });

  const handleScheduleChange = (e) => {
    const { name, value } = e.target;

    setScheduleForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetScheduleForm = () => {
    setScheduleForm({
      student: "",
      date: "",
      time: "",
      instructor: "",
      location: "",
    });

    setEditingScheduleId(null);
    setShowScheduleForm(false);
  };

  const handleScheduleSubmit = (e) => {
    e.preventDefault();

    const newSchedule = {
      id: editingScheduleId || Date.now(),
      ...scheduleForm,
      day: getDayName(scheduleForm.date),
    };

    if (editingScheduleId) {
      setSchedules((prev) =>
        prev.map((item) =>
          item.id === editingScheduleId ? newSchedule : item
        )
      );
    } else {
      setSchedules((prev) => [...prev, newSchedule]);
    }

    resetScheduleForm();
  };

  const handleEditSchedule = (schedule) => {
    setScheduleForm({
      student: schedule.student,
      date: schedule.date,
      time: schedule.time,
      instructor: schedule.instructor,
      location: schedule.location,
    });

    setEditingScheduleId(schedule.id);
    setShowScheduleForm(true);

    window.scrollTo(0, 0);
  };

  const handleAddAttendance = (schedule) => {
    const existingAttendance = attendance.find(
      (item) =>
        item.student === schedule.student &&
        item.date === schedule.date &&
        item.time === schedule.time
    );

    if (existingAttendance) {
      navigate("/admin/absensi");
      return;
    }

    const newAttendance = {
      id: Date.now(),
      date: schedule.date,
      student: schedule.student,
      time: schedule.time,
      status: "Belum Diisi",
    };

    setAttendance((prev) => [...prev, newAttendance]);
    navigate("/admin/absensi");
  };

  const handleAttendanceChange = (attendanceId, newStatus) => {
    setAttendance((prev) =>
      prev.map((item) =>
        item.id === attendanceId
          ? { ...item, status: newStatus }
          : item
      )
    );
  };

  const renderContent = () => {
    switch (activePage) {
      case "siswa":
        return (
          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Daftar Siswa Aktif</h2>
              <p>Total {students.length} siswa terdaftar di cabang Anda</p>
            </div>

            <div className="sd-table-wrap">
              <table className="sd-table">
                <thead>
                  <tr>
                    <th>Nama Siswa</th>
                    <th>Paket</th>
                    <th>Cabang</th>
                    <th>Progress</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((s) => (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>{s.package}</td>
                      <td>{s.branch}</td>
                      <td>
                        <div
                          className="sd-progress"
                          style={{ margin: 0, width: "100px" }}
                        >
                          <div
                            className="sd-progress__track"
                            style={{ height: "6px" }}
                          >
                            <div
                              className="sd-progress__fill"
                              style={{ width: `${s.progress}%` }}
                            />
                          </div>
                        </div>

                        <span
                          style={{
                            fontSize: "11px",
                            color: "#888888",
                          }}
                        >
                          {s.progress}%
                        </span>
                      </td>

                      <td>
                        <span
                          className={`sd-badge ${
                            s.status === "Selesai"
                              ? "sd-badge--success"
                              : "sd-badge--warning"
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="sd-btn-icon"
                          aria-label={`Detail ${s.name}`}
                          title={`Detail ${s.name}`}
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );

      case "jadwal":
        return (
          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Jadwal Mengajar Mendatang</h2>
              <p>Daftar jadwal latihan yang akan Anda ajar</p>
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
                    setShowScheduleForm(true);
                  }
                }}
              >
                {showScheduleForm ? <X size={17} /> : <FolderPlus size={17} />}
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
                  <div className="sd-form-field">
                    <label htmlFor="scheduleStudent">Nama Siswa</label>
                    <select
                      id="scheduleStudent"
                      name="student"
                      value={scheduleForm.student}
                      onChange={handleScheduleChange}
                      required
                    >
                      <option value="">Pilih siswa</option>

                      {students.map((student) => (
                        <option key={student.id} value={student.name}>
                          {student.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sd-form-field">
                    <label htmlFor="scheduleDate">Tanggal Latihan</label>
                    <input
                      id="scheduleDate"
                      type="date"
                      name="date"
                      value={scheduleForm.date}
                      onChange={handleScheduleChange}
                      required
                    />
                  </div>

                  <div className="sd-form-field">
                    <label htmlFor="scheduleTime">Waktu Latihan</label>
                    <input
                      id="scheduleTime"
                      type="text"
                      name="time"
                      placeholder="Contoh: 09.00 - 10.00"
                      value={scheduleForm.time}
                      onChange={handleScheduleChange}
                      required
                    />
                  </div>

                  <div className="sd-form-field">
                    <label htmlFor="scheduleInstructor">
                      Nama Instruktur
                    </label>
                    <input
                      id="scheduleInstructor"
                      type="text"
                      name="instructor"
                      placeholder="Nama instruktur"
                      value={scheduleForm.instructor}
                      onChange={handleScheduleChange}
                      required
                    />
                  </div>

                  <div className="sd-form-field sd-form-field--full">
                    <label htmlFor="scheduleLocation">Lokasi Latihan</label>
                    <input
                      id="scheduleLocation"
                      type="text"
                      name="location"
                      placeholder="Lokasi latihan"
                      value={scheduleForm.location}
                      onChange={handleScheduleChange}
                      required
                    />
                  </div>
                </div>

                <div className="sd-schedule-form__actions">
                  <button
                    type="button"
                    className="sd-schedule-cancel-btn"
                    onClick={resetScheduleForm}
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className="sd-schedule-save-btn"
                  >
                    <Save size={16} />
                    {editingScheduleId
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
                      {item.day}, {formatDate(item.date)}
                    </h3>

                    <p>
                      <Clock size={15} /> {item.time}
                    </p>

                    <p>
                      <Users size={15} /> {item.student}
                    </p>

                    <p>
                      <UserRound size={15} /> {item.instructor}
                    </p>

                    <p>
                      <MapPin size={15} /> {item.location}
                    </p>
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
                      Isi Presensi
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
              <h2>Transaksi Pembayaran Terbaru</h2>
              <p>Riwayat pembayaran siswa di cabang Anda</p>
            </div>

            <div className="sd-summary-grid">
              <div className="sd-summary-card">
                <span>Total Transaksi</span>
                <strong>{payments.length}</strong>
              </div>

              <div className="sd-summary-card">
                <span>Total Pendapatan</span>
                <strong style={{ color: "var(--sd-green)" }}>
                  Rp2.450.000
                </strong>
              </div>
            </div>

            <div className="sd-table-wrap">
              <table className="sd-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Siswa</th>
                    <th>Deskripsi</th>
                    <th>Jumlah</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map((p, i) => (
                    <tr key={i}>
                      <td>{p.date}</td>
                      <td>{p.student}</td>
                      <td>{p.desc}</td>
                      <td>{p.amount}</td>
                      <td>
                        <span
                          className={`sd-badge ${
                            p.status === "Lunas"
                              ? "sd-badge--success"
                              : "sd-badge--warning"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );

      case "absensi": {
        const totalPresent = attendance.filter(
          (item) => item.status === "Hadir"
        ).length;

        const attendanceRate =
          attendance.length > 0
            ? Math.round((totalPresent / attendance.length) * 100)
            : 0;

        return (
          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Rekap Absensi Siswa</h2>
              <p>Catatan kehadiran pada jadwal yang Anda ajar</p>
            </div>

            <div className="sd-summary-grid">
              <div className="sd-summary-card">
                <span>Total Pertemuan</span>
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
                      <th>Waktu</th>
                      <th>Status Kehadiran</th>
                    </tr>
                  </thead>

                  <tbody>
                    {attendance.map((a) => (
                      <tr key={a.id}>
                        <td>{formatDate(a.date)}</td>
                        <td>{a.student}</td>
                        <td>{a.time}</td>
                        <td>
                          <select
                            className="sd-attendance-select"
                            value={a.status}
                            onChange={(e) =>
                              handleAttendanceChange(a.id, e.target.value)
                            }
                            aria-label={`Status kehadiran ${a.student}`}
                          >
                            {attendanceOptions.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      }

      case "profil":
        return (
          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Informasi Akun Admin</h2>
              <p>Data profil Anda sebagai admin NAILAH JAYA</p>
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
                {adminProfile.name.charAt(0)}
              </div>

              <div>
                <h3>{adminProfile.name}</h3>
                <span>
                  {adminProfile.role} · {adminProfile.branch}
                </span>
              </div>
            </div>

            <div className="sd-profile-grid">
              <div className="sd-info">
                <p>Email</p>
                <strong>
                  <Mail size={15} /> {adminProfile.email}
                </strong>
              </div>

              <div className="sd-info">
                <p>Nomor Telepon</p>
                <strong>
                  <Phone size={15} /> {adminProfile.phone}
                </strong>
              </div>

              <div className="sd-info">
                <p>Cabang</p>
                <strong>
                  <MapPin size={15} /> {adminProfile.branch}
                </strong>
              </div>

              <div className="sd-info">
                <p>Status Akun</p>
                <strong>
                  <CheckCircle size={15} /> Terverifikasi
                </strong>
              </div>
            </div>
          </section>
        );

      default:
        return <p className="sd-empty">Halaman tidak ditemukan.</p>;
    }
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

        <Link to="/" className="sd-sidebar__logout">
          <LogOut size={19} />
          <span>Logout</span>
        </Link>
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
              aria-label="Notifikasi"
            >
              <Bell size={20} />
            </button>

            <div className="sd-topbar__initial">A</div>
          </div>
        </header>

        {renderContent()}

        <button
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
