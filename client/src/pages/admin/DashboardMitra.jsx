import { useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  ClipboardList,
  CreditCard,
  UserRound,
  LogOut,
  Bell,
  UsersRound,
  FolderPlus,
  ClipboardCheck,
  Clock,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  MapPin,
  Phone,
  Mail,
  Eye,
} from "lucide-react";
import logo from "../../assets/logo.png";
import "../../styles/student.css";
import "../../styles/mitra.css";

// ===== MENU SIDEBAR =====
const menu = [
  { label: "Dashboard", page: "dashboard", icon: LayoutDashboard },
  { label: "Data Siswa", page: "siswa", icon: Users },
  { label: "Jadwal", page: "jadwal", icon: CalendarDays },
  { label: "Pembayaran", page: "pembayaran", icon: CreditCard },
  { label: "Rekap Absensi", page: "absensi", icon: ClipboardList },
  { label: "Profil", page: "profil", icon: UserRound },
];

// ===== DATA DUMMY =====
const mitra = {
  name: "Mitra Nailah Jaya",
  email: "mitra@nailahjaya.com",
  phone: "081234567890",
  branch: "Cabang Pusat",
  role: "Mitra / Instruktur",
  totalRegistrations: 120,
  newRegistrations: 15,
  activeStudents: 95,
};

const recentRegistrations = [
  { name: "Budi Santoso", package: "Paket C", branch: "Cabang Pusat", status: "Melengkapi" },
  { name: "Siti Aminah", package: "Paket B", branch: "Cabang Utara", status: "Melengkapi" },
  { name: "Andi Pratama", package: "Paket B", branch: "Cabang Pusat", status: "Selesai" },
];

const todaySchedule = [
  { time: "09:00 - 10:30", class: "Kelas Teori A" },
  { time: "13:00 - 15:00", class: "Praktik Lapangan" },
  { time: "15:00 - 16:30", class: "Kelas Praktik B" },
];

const chartData = [
  { day: "Sen", val: 18 },
  { day: "Sel", val: 22 },
  { day: "Rab", val: 9 },
  { day: "Kam", val: 14 },
  { day: "Jum", val: 21 },
  { day: "Sab", val: 16 },
  { day: "Min", val: 30 },
];

const students = [
  { id: 1, name: "Budi Santoso", package: "Paket C", branch: "Cabang Pusat", status: "Aktif", progress: 60 },
  { id: 2, name: "Siti Aminah", package: "Paket B", branch: "Cabang Utara", status: "Aktif", progress: 30 },
  { id: 3, name: "Andi Pratama", package: "Paket B", branch: "Cabang Pusat", status: "Selesai", progress: 100 },
  { id: 4, name: "Dewi Lestari", package: "Paket A", branch: "Cabang Selatan", status: "Aktif", progress: 15 },
];

const schedules = [
  { date: "30 November 2026", day: "Senin", time: "09.00 - 10.00", instructor: "Pak Joko", student: "Budi Santoso", location: "Lapangan Pusat" },
  { date: "30 November 2026", day: "Senin", time: "13.00 - 14.00", instructor: "Bu Rina", student: "Siti Aminah", location: "Lapangan Utara" },
  { date: "1 Desember 2026", day: "Selasa", time: "10.00 - 11.00", instructor: "Pak Joko", student: "Dewi Lestari", location: "Lapangan Pusat" },
];

const payments = [
  { date: "28 Nov 2026", student: "Budi Santoso", desc: "Cicilan 2 Paket C", amount: "Rp750.000", status: "Lunas" },
  { date: "27 Nov 2026", student: "Siti Aminah", desc: "DP Paket B", amount: "Rp500.000", status: "Lunas" },
  { date: "25 Nov 2026", student: "Dewi Lestari", desc: "Pembayaran Paket A", amount: "Rp1.200.000", status: "Pending" },
];

const attendance = [
  { date: "28 Nov 2026", student: "Budi Santoso", time: "09.00 - 10.00", status: "Hadir" },
  { date: "28 Nov 2026", student: "Siti Aminah", time: "13.00 - 14.00", status: "Hadir" },
  { date: "27 Nov 2026", student: "Andi Pratama", time: "10.00 - 11.00", status: "Izin" },
];

const pageTitles = {
  dashboard: "Dashboard Mitra",
  siswa: "Data Siswa",
  jadwal: "Jadwal Mengajar",
  pembayaran: "Riwayat Pembayaran",
  absensi: "Rekap Absensi",
  profil: "Profil Mitra",
};

const pageDescriptions = {
  dashboard: "Selamat datang di dashboard Anda",
  siswa: "Kelola data siswa yang terdaftar di cabang Anda",
  jadwal: "Jadwal mengajar Anda minggu ini",
  pembayaran: "Transaksi pembayaran siswa di cabang Anda",
  absensi: "Rekap kehadiran siswa pada jadwal Anda",
  profil: "Informasi akun mitra Anda",
};

// ===== KOMPONEN STAT CARD =====
function StatCard({ icon, label, value, tone = "default" }) {
  const Icon = icon;
  return (
    <div className={`sd-stat sd-stat--${tone}`}>
      <div className="sd-stat__icon">
        <Icon size={24} />
      </div>
      <div>
        <p className="sd-stat__label">{label}</p>
        <strong className="sd-stat__value">{value}</strong>
      </div>
    </div>
  );
}

// ===== KOMPONEN GRAFIK =====
function RegistrationChart({ data }) {
  const [hovered, setHovered] = useState(null);
  const width = 600;
  const height = 200;
  const pad = 30;
  const maxVal = Math.max(...data.map((d) => d.val)) + 5;

  const points = data.map((d, i) => ({
    ...d,
    x: pad + (i * (width - 2 * pad)) / (data.length - 1),
    y: height - pad - (d.val / maxVal) * (height - 2 * pad),
  }));

  const line = points.map((p) => `${p.x},${p.y}`).join(" ");
  const area = `M ${points[0].x},${height - pad} L ${line.replace(/ /g, " L ")} L ${points[points.length - 1].x},${height - pad} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="sd-chart" role="img" aria-label="Grafik pendaftaran">
      <defs>
        <linearGradient id="sdChartFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e99560" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#e99560" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((tick, i) => (
        <line key={i} x1={pad} y1={height - pad - tick * (height - 2 * pad)} x2={width - pad} y2={height - pad - tick * (height - 2 * pad)} stroke="#e6eaf2" />
      ))}
      <path d={area} fill="url(#sdChartFill)" />
      <polyline points={line} fill="none" stroke="#e99560" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={i} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}>
          <circle cx={p.x} cy={p.y} r={hovered === i ? 7 : 5} fill="#ffffff" stroke="#e99560" strokeWidth="2.5" />
          <text x={p.x} y={height - 8} textAnchor="middle" fontSize="12" fill="#888888">{p.day}</text>
          {hovered === i && (
            <g>
              <rect x={p.x - 16} y={p.y - 32} width="32" height="21" rx="6" fill="#293b63" />
              <text x={p.x} y={p.y - 17} textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">{p.val}</text>
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}

// ===== HALAMAN UTAMA =====
function DashboardMitra() {
  const [activePage, setActivePage] = useState("dashboard");
  const firstName = mitra.name.split(" ")[0];

  const handleMenuClick = (page) => {
    setActivePage(page);
    window.scrollTo(0, 0);
  };

  const renderContent = () => {
    switch (activePage) {
      case "dashboard":
        return (
          <>
            <section className="sd-stats">
              <StatCard icon={UsersRound} label="Total Pendaftaran" value={mitra.totalRegistrations} />
              <StatCard icon={FolderPlus} label="Pendaftaran Baru" value={mitra.newRegistrations} />
              <StatCard icon={ClipboardCheck} label="Total Siswa Aktif" value={mitra.activeStudents} />
            </section>

            <div className="sd-mitra-grid">
              <div className="sd-mitra-col">
                <section className="sd-panel">
                  <div className="sd-panel__heading">
                    <h2>Data Pendaftaran Terbaru</h2>
                    <p>Daftar siswa yang baru melakukan pendaftaran.</p>
                  </div>
                  {recentRegistrations.length === 0 ? (
                    <p className="sd-empty">Belum ada pendaftaran baru.</p>
                  ) : (
                    <div className="sd-table-wrap">
                      <table className="sd-table">
                        <thead>
                          <tr>
                            <th>Nama</th>
                            <th>Paket</th>
                            <th>Cabang</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentRegistrations.map((item) => (
                            <tr key={item.name}>
                              <td>{item.name}</td>
                              <td>{item.package}</td>
                              <td>{item.branch}</td>
                              <td>
                                <span className={`sd-badge${item.status === "Selesai" ? " sd-badge--success" : " sd-badge--warning"}`}>
                                  {item.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <button className="sd-inline-link" style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }} onClick={() => handleMenuClick("siswa")}>
                    Lihat Semua <ArrowRight size={15} />
                  </button>
                </section>

                <section className="sd-panel">
                  <div className="sd-panel__heading">
                    <h2>Grafik Pendaftaran</h2>
                    <p>Jumlah pendaftar 7 hari terakhir.</p>
                  </div>
                  <RegistrationChart data={chartData} />
                </section>
              </div>

              <section className="sd-panel">
                <div className="sd-panel__heading">
                  <h2>Jadwal Hari Ini</h2>
                  <p>Agenda kelas yang terjadwal hari ini.</p>
                </div>
                <ul className="sd-today-list">
                  {todaySchedule.map((item) => (
                    <li key={item.time}>
                      <div className="sd-today-list__icon">
                        <Clock size={18} />
                      </div>
                      <div className="sd-today-list__text">
                        <strong>{item.time}</strong>
                        <span>{item.class}</span>
                      </div>
                    </li>
                  ))}
                </ul>
                <button className="sd-inline-link" style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", marginTop: "18px" }} onClick={() => handleMenuClick("jadwal")}>
                  Lihat Semua <ArrowRight size={15} />
                </button>
              </section>
            </div>
          </>
        );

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
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <div className="sd-progress" style={{ margin: 0, width: "80px" }}>
                            <div className="sd-progress__track" style={{ height: "6px" }}>
                              <div className="sd-progress__fill" style={{ width: `${s.progress}%` }} />
                            </div>
                          </div>
                          <span style={{ fontSize: "11px", color: "#888888" }}>{s.progress}%</span>
                        </div>
                      </td>
                      <td>
                        <span className={`sd-badge ${s.status === "Selesai" ? "sd-badge--success" : "sd-badge--warning"}`}>
                          {s.status}
                        </span>
                      </td>
                      <td>
                        <button className="sd-btn-icon" aria-label="Detail"><Eye size={16} /></button>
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
            {schedules.map((item, i) => (
              <div className="sd-schedule-card" key={i}>
                <div className="sd-schedule-card__date">
                  <CalendarDays size={24} />
                </div>
                <div className="sd-schedule-card__content">
                  <h3>{item.day}, {item.date}</h3>
                  <p><Clock size={15} /> {item.time}</p>
                  <p><Users size={15} /> {item.student}</p>
                  <p><MapPin size={15} /> {item.location}</p>
                </div>
              </div>
            ))}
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
                <strong style={{ color: "var(--sd-green)" }}>Rp2.450.000</strong>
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
                        <span className={`sd-badge ${p.status === "Lunas" ? "sd-badge--success" : "sd-badge--warning"}`}>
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

      case "absensi":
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
                  {Math.round((attendance.filter((a) => a.status === "Hadir").length / attendance.length) * 100)}%
                </strong>
              </div>
            </div>
            <div className="sd-table-wrap">
              <table className="sd-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Siswa</th>
                    <th>Waktu</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((a, i) => (
                    <tr key={i}>
                      <td>{a.date}</td>
                      <td>{a.student}</td>
                      <td>{a.time}</td>
                      <td>
                        <span className={`sd-badge ${a.status === "Hadir" ? "sd-badge--success" : "sd-badge--warning"}`}>
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );

      case "profil":
        return (
          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Informasi Akun Mitra</h2>
              <p>Data profil Anda sebagai mitra NAILAH JAYA</p>
            </div>
            <div className="sd-profile">
              <div className="sd-topbar__initial" style={{ width: "60px", height: "60px", fontSize: "22px" }}>
                {mitra.name.charAt(0)}
              </div>
              <div>
                <h3>{mitra.name}</h3>
                <span>{mitra.role} · {mitra.branch}</span>
              </div>
            </div>
            <div className="sd-profile-grid">
              <div className="sd-info">
                <p>Email</p>
                <strong><Mail size={15} /> {mitra.email}</strong>
              </div>
              <div className="sd-info">
                <p>Nomor Telepon</p>
                <strong><Phone size={15} /> {mitra.phone}</strong>
              </div>
              <div className="sd-info">
                <p>Cabang</p>
                <strong><MapPin size={15} /> {mitra.branch}</strong>
              </div>
              <div className="sd-info">
                <p>Status Akun</p>
                <strong><CheckCircle size={15} /> Terverifikasi</strong>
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
          {menu.map(({ label, page, icon: Icon }) => (
            <button
              key={label}
              onClick={() => handleMenuClick(page)}
              className={`sd-sidebar__link sd-sidebar__btn${activePage === page ? " is-active" : ""}`}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <Link to="/" className="sd-sidebar__logout">
          <LogOut size={19} />
          <span>Logout</span>
        </Link>
      </aside>

      <main className="sd-main">
        <header className="sd-topbar">
          <div className="sd-topbar__user">
            <div className="sd-topbar__avatar">
              <UserRound size={26} />
            </div>
            <div>
              <h1>
                {activePage === "dashboard" ? (
                  <>
                    Hai, {firstName}!{" "}
                    <span role="img" aria-label="melambaikan tangan">👋</span>
                  </>
                ) : (
                  pageTitles[activePage]
                )}
              </h1>
              <p>{pageDescriptions[activePage]}</p>
            </div>
          </div>

          <div className="sd-topbar__actions">
            <button type="button" className="sd-topbar__bell" aria-label="Notifikasi">
              <Bell size={20} />
            </button>
            <div className="sd-topbar__initial">{firstName.charAt(0)}</div>
          </div>
        </header>

        {renderContent()}

        {activePage !== "dashboard" && (
          <button
            onClick={() => handleMenuClick("dashboard")}
            className="sd-back"
            style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", marginTop: "16px" }}
          >
            <ArrowLeft size={17} /> Kembali ke Dashboard
          </button>
        )}
      </main>
    </div>
  );
}

export default DashboardMitra;