
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  CreditCard,
  UserRound,
  LogOut,
  Clock,
  MapPin,
  User,
  Car,
  ArrowRight,
} from "lucide-react";
import "../../styles/student.css";

const menu = [
  { label: "Dashboard", to: "/student/dashboard", icon: LayoutDashboard },
  { label: "Jadwal Latihan", to: "/student/schedule", icon: CalendarDays },
  { label: "Riwayat", to: "/student/history", icon: ClipboardList },
  { label: "Pembayaran", to: "/student/payment", icon: CreditCard },
  { label: "Profil", to: "/student/profile", icon: UserRound },
];

const schedules = [
  {
    id: 1,
    date: "30 November 2026",
    day: "Senin",
    time: "09.00 - 10.00 WIB",
    instructor: "Instruktur Nailah Jaya",
    location: "Lapangan Praktik Nailah Jaya",
    material: "Pengenalan kendaraan dan persiapan berkendara",
    status: "Akan Datang",
  },
  {
    id: 2,
    date: "2 Desember 2026",
    day: "Rabu",
    time: "10.00 - 11.00 WIB",
    instructor: "Instruktur Nailah Jaya",
    location: "Lapangan Praktik Nailah Jaya",
    material: "Latihan dasar mengemudi",
    status: "Terjadwal",
  },
  {
    id: 3,
    date: "5 Desember 2026",
    day: "Sabtu",
    time: "09.00 - 10.00 WIB",
    instructor: "Instruktur Nailah Jaya",
    location: "Lapangan Praktik Nailah Jaya",
    material: "Latihan berkendara di jalan raya",
    status: "Terjadwal",
  },
];

function StudentSchedule() {
  return (
    <div className="student-layout">
      <aside className="student-sidebar">
        <div className="sidebar-logo">
          <h2>NAILAH JAYA</h2>
          <p>Student Area</p>
        </div>

        <nav className="sidebar-menu">
          {menu.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                to={item.to}
                className={
                  item.label === "Jadwal Latihan"
                    ? "sidebar-link active"
                    : "sidebar-link"
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <Link to="/" className="sidebar-link logout-link">
          <LogOut size={19} />
          <span>Keluar</span>
        </Link>
      </aside>

      <main className="student-main schedule-page">
        <header className="student-header">
          <div>
            <h1>Jadwal Latihan</h1>
            <p>Lihat jadwal latihan mengemudi Anda.</p>
          </div>
        </header>

        <section className="schedule-highlight">
          <div className="schedule-highlight-content">
            <span className="schedule-label">JADWAL BERIKUTNYA</span>
            <h2>{schedules[0].date}</h2>
            <p>{schedules[0].day} · {schedules[0].time}</p>

            <div className="schedule-highlight-info">
              <span>
                <MapPin size={17} />
                {schedules[0].location}
              </span>
              <span>
                <User size={17} />
                {schedules[0].instructor}
              </span>
            </div>
          </div>

          <div className="schedule-highlight-icon">
            <CalendarDays size={55} />
          </div>
        </section>

        <section className="schedule-list-section">
          <div className="schedule-section-header">
            <div>
              <h2>Semua Jadwal</h2>
              <p>Daftar jadwal latihan yang telah ditentukan.</p>
            </div>
            <span>{schedules.length} Jadwal</span>
          </div>

          <div className="schedule-list">
            {schedules.map((schedule) => (
              <article className="schedule-item" key={schedule.id}>
                <div className="schedule-date">
                  <CalendarDays size={23} />
                  <div>
                    <strong>{schedule.date}</strong>
                    <span>{schedule.day}</span>
                  </div>
                </div>

                <div className="schedule-meta">
                  <span>
                    <Clock size={16} />
                    {schedule.time}
                  </span>
                  <span>
                    <User size={16} />
                    {schedule.instructor}
                  </span>
                  <span>
                    <MapPin size={16} />
                    {schedule.location}
                  </span>
                  <span>
                    <Car size={16} />
                    {schedule.material}
                  </span>
                </div>

                <div className="schedule-status">
                  <span
                    className={
                      schedule.id === 1
                        ? "schedule-status upcoming"
                        : "schedule-status scheduled"
                    }
                  >
                    {schedule.status}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <Link to="/student/dashboard" className="schedule-back">
          <ArrowRight size={17} />
          Kembali ke Dashboard
        </Link>
      </main>
    </div>
  );
}

export default StudentSchedule;
