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
  Car,
  Wallet,
  Search,
  Eye,
} from "lucide-react";
import logo from "../../assets/logo.png";
import "../../styles/student.css";
import "../../styles/mitra.css";

const menu = [
  { label: "Dashboard", to: "/dashboard-mitra", icon: LayoutDashboard },
  { label: "Data Siswa", page: "siswa", icon: Users },
  { label: "Jadwal", page: "jadwal", icon: CalendarDays },
  { label: "Pembayaran", page: "pembayaran", icon: CreditCard },
  { label: "Rekap Absensi", page: "absensi", icon: ClipboardList },
  { label: "Profil", page: "profil", icon: UserRound },
];

// Data dummy (nanti diganti fetch dari API)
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

const mitraProfile = {
  name: "Mitra Nailah Jaya",
  email: "mitra@nailahjaya.com",
  phone: "081234567890",
  branch: "Cabang Pusat",
  role: "Mitra / Instruktur",
};

const pageTitles = {
  siswa: "Data Siswa",
  jadwal: "Jadwal Mengajar",
  pembayaran: "Riwayat Pembayaran",
  absensi: "Rekap Absensi",
  profil: "Profil Mitra",
};

const pageDescriptions = {
  siswa: "Kelola data siswa yang terdaftar di cabang Anda",
  jadwal: "Jadwal mengajar Anda minggu ini",
  pembayaran: "Transaksi pembayaran siswa di cabang Anda",
  absensi: "Rekap kehadiran siswa pada jadwal Anda",
  profil: "Informasi akun mitra Anda",
};

function MitraDetail() {
  const { page } = useParams();
  const navigate = useNavigate();
  const activePage = page || "siswa";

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
                        <div className="sd-progress" style={{ margin: 0, width: "100px" }}>
                          <div className="sd-progress__track" style={{ height: "6px" }}>
                            <div className="sd-progress__fill" style={{ width: `${s.progress}%` }} />
                          </div>
                        </div>
                        <span style={{ fontSize: "11px", color: "#888888" }}>{s.progress}%</span>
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
                  {Math.round((attendance.filter(a => a.status === "Hadir").length / attendance.length) * 100)}%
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
                {mitraProfile.name.charAt(0)}
              </div>
              <div>
                <h3>{mitraProfile.name}</h3>
                <span>{mitraProfile.role} · {mitraProfile.branch}</span>
              </div>
            </div>
            <div className="sd-profile-grid">
              <div className="sd-info">
                <p>Email</p>
                <strong><Mail size={15} /> {mitraProfile.email}</strong>
              </div>
              <div className="sd-info">
                <p>Nomor Telepon</p>
                <strong><Phone size={15} /> {mitraProfile.phone}</strong>
              </div>
              <div className="sd-info">
                <p>Cabang</p>
                <strong><MapPin size={15} /> {mitraProfile.branch}</strong>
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
          {menu.map(({ label, to, page: p, icon: Icon }) => {
            const isActive = p ? activePage === p : window.location.pathname === to;
            return (
              <Link
                key={label}
                to={to || `/mitra/${p}`}
                className={`sd-sidebar__link${isActive ? " is-active" : ""}`}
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
            <button type="button" className="sd-topbar__bell" aria-label="Notifikasi">
              <Bell size={20} />
            </button>
            <div className="sd-topbar__initial">M</div>
          </div>
        </header>

        {renderContent()}

        <button onClick={() => navigate(-1)} className="sd-back" style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
          <ArrowLeft size={17} /> Kembali
        </button>
      </main>
    </div>
  );
}

export default MitraDetail;