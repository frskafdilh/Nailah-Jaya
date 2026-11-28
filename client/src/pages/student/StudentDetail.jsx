
import { Link, useSearchParams } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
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
} from "lucide-react";
import logo from "../../assets/logo.png";
import "../../styles/student.css";

const menu = [
  { label: "Dashboard", to: "/student/dashboard", icon: LayoutDashboard },
  { label: "Pendaftaran", tab: "pendaftaran", icon: FileText },
  { label: "Jadwal Latihan", tab: "jadwal", icon: CalendarDays },
  { label: "Riwayat Absensi", tab: "absensi", icon: ClipboardList },
  { label: "Riwayat Pembayaran", tab: "pembayaran", icon: CreditCard },
  { label: "Profil Akun", tab: "profil", icon: UserRound },
];

const student = {
  name: "Friska Fadilah",
  email: "friska@email.com",
  phone: "081234567890",
  photo: "",
  package: "Paket C",
  courseStatus: "Aktif",
  paymentStatus: "Lunas",
  progress: 60,
};

const schedules = [
  {
    date: "30 November 2026",
    day: "Senin",
    time: "09.00 - 10.00 WIB",
    instructor: "Instruktur A",
    location: "Lapangan Latihan NAILAH JAYA",
    status: "Akan Datang",
  },
  {
    date: "5 Desember 2026",
    day: "Sabtu",
    time: "10.00 - 11.00 WIB",
    instructor: "Instruktur A",
    location: "Lapangan Latihan NAILAH JAYA",
    status: "Terjadwal",
  },
];

const attendance = [
  { date: "10 November 2026", time: "09.00 - 10.00", status: "Hadir" },
  { date: "15 November 2026", time: "09.00 - 10.00", status: "Hadir" },
  { date: "20 November 2026", time: "09.00 - 10.00", status: "Hadir" },
  { date: "25 November 2026", time: "09.00 - 10.00", status: "Hadir" },
];

const payments = [
  {
    date: "1 November 2026",
    description: "Pembayaran Paket C",
    amount: "Rp1.500.000",
    method: "Transfer Bank",
    status: "Lunas",
  },
];

function StudentDetail() {
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "pendaftaran";

  const pageTitles = {
    pendaftaran: "Detail Kursus",
    jadwal: "Jadwal Latihan",
    absensi: "Riwayat Absensi",
    pembayaran: "Riwayat Pembayaran",
    profil: "Profil Akun",
  };

  const pageDescriptions = {
    pendaftaran: "Halaman detail kursus Anda",
    jadwal: "Halaman jadwal latihan Anda",
    absensi: "Halaman riwayat absensi Anda",
    pembayaran: "Halaman riwayat pembayaran Anda",
    profil: "Halaman profil akun Anda",
  };

  const renderContent = () => {
    switch (activeTab) {
      case "jadwal":
        return (
          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Jadwal Latihan Mengemudi</h2>
              <p>Daftar jadwal latihan yang sudah ditentukan.</p>
            </div>

            {schedules.map((item, index) => (
              <div className="sd-schedule-card" key={index}>
                <div className="sd-schedule-card__date">
                  <CalendarDays size={24} />
                </div>
                <div className="sd-schedule-card__content">
                  <span className="sd-schedule-card__status">
                    {item.status}
                  </span>
                  <h3>{item.day}, {item.date}</h3>
                  <p><Clock size={15} /> {item.time}</p>
                  <p><UserRound size={15} /> {item.instructor}</p>
                  <p><MapPin size={15} /> {item.location}</p>
                </div>
              </div>
            ))}
          </section>
        );

      case "absensi":
        return (
          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Riwayat Kehadiran</h2>
              <p>Catatan kehadiran selama mengikuti latihan.</p>
            </div>

            <div className="sd-summary-grid">
              <div className="sd-summary-card">
                <span>Total Pertemuan</span>
                <strong>{attendance.length}</strong>
              </div>
              <div className="sd-summary-card">
                <span>Total Kehadiran</span>
                <strong>
                  {attendance.filter((item) => item.status === "Hadir").length}
                </strong>
              </div>
            </div>

            <div className="sd-table-wrap">
              <table className="sd-table">
                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Tanggal</th>
                    <th>Waktu</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((item, index) => (
                    <tr key={item.date}>
                      <td>{index + 1}</td>
                      <td>{item.date}</td>
                      <td>{item.time}</td>
                      <td>
                        <span className="sd-badge sd-badge--success">
                          <CheckCircle size={13} /> {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );

      case "pembayaran":
        return (
          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Riwayat Pembayaran</h2>
              <p>Informasi transaksi pembayaran kursus kamu.</p>
            </div>

            <div className="sd-payment-summary">
              <div className="sd-payment-summary__icon">
                <Wallet size={25} />
              </div>
              <div>
                <span>Status Pembayaran</span>
                <h3>Lunas</h3>
                <p>Pembayaran paket kursus telah diterima.</p>
              </div>
            </div>

            <div className="sd-table-wrap">
              <table className="sd-table">
                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Tanggal</th>
                    <th>Deskripsi</th>
                    <th>Metode</th>
                    <th>Jumlah</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((item, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{item.date}</td>
                      <td>{item.description}</td>
                      <td>{item.method}</td>
                      <td>{item.amount}</td>
                      <td>
                        <span className="sd-badge sd-badge--success">
                          <CheckCircle size={13} /> {item.status}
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
              <h2>Informasi Profil</h2>
              <p>Informasi akun siswa yang terdaftar.</p>
            </div>

            <div className="sd-profile">
              <div>
                <h3>{student.name}</h3>
                <span>Siswa NAILAH JAYA</span>
              </div>
            </div>

            <div className="sd-profile-grid">
              <div className="sd-info">
                <p>Nama Lengkap</p>
                <strong>{student.name}</strong>
              </div>
              <div className="sd-info">
                <p>Email</p>
                <strong><Mail size={15} /> {student.email}</strong>
              </div>
              <div className="sd-info">
                <p>Nomor Telepon</p>
                <strong><Phone size={15} /> {student.phone}</strong>
              </div>
              <div className="sd-info">
                <p>Paket Kursus</p>
                <strong><Car size={15} /> {student.package}</strong>
              </div>
            </div>
          </section>
        );

      default:
        return (
          <>
            <section className="sd-panel">
              <div className="sd-panel__heading">
                <h2>Informasi Paket Kursus</h2>
                <p>Informasi pendaftaran dan status pembelajaran kamu.</p>
              </div>

              <div className="sd-info-grid">
                <div className="sd-info">
                  <p>Nama Siswa</p>
                  <strong>{student.name}</strong>
                </div>
                <div className="sd-info">
                  <p>Paket Kursus</p>
                  <strong>{student.package}</strong>
                </div>
                <div className="sd-info">
                  <p>Status Kursus</p>
                  <span className="sd-badge sd-badge--success">
                    {student.courseStatus}
                  </span>
                </div>
                <div className="sd-info">
                  <p>Status Pembayaran</p>
                  <span className="sd-badge sd-badge--success">
                    {student.paymentStatus}
                  </span>
                </div>
              </div>

              <div className="sd-progress">
                <div className="sd-progress__head">
                  <h3>Progres Pembelajaran</h3>
                  <strong>{student.progress}%</strong>
                </div>
                <div className="sd-progress__track">
                  <div
                    className="sd-progress__fill"
                    style={{ width: `${student.progress}%` }}
                  />
                </div>
              </div>
            </section>

            <section className="sd-panel">
              <div className="sd-panel__heading">
                <h2>Jadwal Latihan Berikutnya</h2>
              </div>
              <div className="sd-schedule">
                <div className="sd-schedule__icon">
                  <CalendarDays size={22} />
                </div>
                <div>
                  <h4>30 November 2026</h4>
                  <p><Clock size={14} /> 09.00 - 10.00 WIB</p>
                </div>
              </div>
              <Link to="/student/detail?tab=jadwal" className="sd-inline-link">
                Lihat semua jadwal latihan
              </Link>
            </section>

            <section className="sd-panel">
              <div className="sd-panel__heading">
                <h2>Riwayat Presensi</h2>
              </div>
              <div className="sd-table-wrap">
                <table className="sd-table">
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Tanggal</th>
                      <th>Waktu</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.map((item, index) => (
                      <tr key={item.date}>
                        <td>{index + 1}</td>
                        <td>{item.date}</td>
                        <td>{item.time}</td>
                        <td>
                          <span className="sd-badge sd-badge--success">
                            <CheckCircle size={13} /> {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Link to="/student/detail?tab=absensi" className="sd-inline-link">
                Lihat semua riwayat absensi
              </Link>
            </section>
          </>
        );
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
          {menu.map(({ label, to, tab, icon: Icon }) => {
            const isActive = tab
              ? activeTab === tab
              : window.location.pathname === to;

            return (
              <Link
                key={label}
                to={to || `/student/detail?tab=${tab}`}
                className={`sd-sidebar__link ${isActive ? "is-active" : ""}`}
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
              <h1>{pageTitles[activeTab] || "Detail Kursus"}</h1>
              <p>{pageDescriptions[activeTab] || "Halaman detail kursus Anda"}</p>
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

            <div className="sd-topbar__avatar">
              {student.photo ? (
                <img src={student.photo} alt={`Foto ${student.name}`} />
              ) : (
                <span className="sd-topbar__initial">
                  {student.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
          </div>
        </header>

        {renderContent()}

        <Link to="/student/dashboard" className="sd-back">
          <ArrowLeft size={17} /> Kembali ke Dashboard
        </Link>
      </main>
    </div>
  );
}

export default StudentDetail;
