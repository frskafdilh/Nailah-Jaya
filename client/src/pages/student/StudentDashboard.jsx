import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  CalendarDays,
  ClipboardList,
  CreditCard,
  UserRound,
  LogOut,
  Bell,
  Car,
  CheckCircle,
  ArrowRight,
} from "lucide-react";
import logo from "../../assets/logo.png";
import "../../styles/student.css";

const menu = [
  { label: "Dashboard", to: "/student/dashboard", icon: LayoutDashboard },
  { label: "Pendaftaran", to: "/student/detail", icon: FileText },
  { label: "Jadwal Latihan", to: "/student/detail", icon: CalendarDays },
  { label: "Riwayat Absensi", to: "/student/detail", icon: ClipboardList },
  { label: "Riwayat Pembayaran", to: "/student/detail", icon: CreditCard },
  { label: "Profil Akun", to: "/student/detail", icon: UserRound },
];

// Data sementara. Nanti ganti dengan data siswa yang sedang login (API).
// Sapaan otomatis memakai nama depan dari "name".
const student = {
  name: "Friska Fadilah",
  package: "Paket C",
  status: "Aktif",
  nextSchedule: "", // kosong = "Belum Tersedia"
};

const recentActivities = [
  { date: "15 Nov 2026", activity: "Latihan Mengemudi", status: "Hadir" },
  { date: "10 Nov 2026", activity: "Teori & Evaluasi", status: "Hadir" },
];

// tone: "default" (ikon kuning) | "success" (ikon hijau)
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

function StudentDashboard() {
  const activeMenu = "Dashboard";
  const firstName = student.name.split(" ")[0];

  return (
    <div className="sd-layout">
      <aside className="sd-sidebar">
        <div className="sd-sidebar__brand">
          <img src={logo} alt="Logo NAILAH JAYA" />
          <h2>NAILAH JAYA</h2>
        </div>

        <nav className="sd-sidebar__menu">
          {menu.map(({ label, to, icon: Icon }) => (
            <Link
              key={label}
              to={to}
              className={`sd-sidebar__link${
                label === activeMenu ? " is-active" : ""
              }`}
            >
              <Icon size={19} />
              <span>{label}</span>
            </Link>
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
                Hai, {firstName}!{" "}
                <span role="img" aria-label="melambaikan tangan">
                  👋
                </span>
              </h1>
              <p>Selamat datang di dashboard Anda</p>
            </div>
          </div>

          <div className="sd-topbar__actions">
            <button type="button" className="sd-topbar__bell" aria-label="Notifikasi">
              <Bell size={20} />
            </button>
            <div className="sd-topbar__initial">{firstName.charAt(0)}</div>
          </div>
        </header>

        <section className="sd-stats">
          <StatCard icon={Car} label="Paket Kursus" value={student.package} />
          <StatCard
            icon={CheckCircle}
            label="Status"
            value={student.status}
            tone={student.status === "Aktif" ? "success" : "default"}
          />
          <StatCard
            icon={CalendarDays}
            label="Jadwal Berikutnya"
            value={student.nextSchedule || "Belum Tersedia"}
          />
        </section>

        <section className="sd-panel">
          <div className="sd-panel__heading">
            <h2>Riwayat Terbaru</h2>
            <Link to="/student/detail" className="sd-link">
              Lihat Semua <ArrowRight size={15} />
            </Link>
          </div>

          {recentActivities.length === 0 ? (
            <p className="sd-empty">Belum ada riwayat kegiatan.</p>
          ) : (
            <div className="sd-table-wrap">
              <table className="sd-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Kegiatan</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivities.map((item) => (
                    <tr key={`${item.date}-${item.activity}`}>
                      <td>{item.date}</td>
                      <td>{item.activity}</td>
                      <td>
                        <span className="sd-badge sd-badge--success">
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default StudentDashboard;