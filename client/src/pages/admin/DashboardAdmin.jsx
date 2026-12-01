
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminAttendance from "./AdminAttendance";
import AdminPayments from "./AdminPayments";
import AdminRegistrations from "./AdminRegistrations";
import AdminSchedules from "./AdminSchedules";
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
  MapPin,
  Phone,
  Mail,
} from "lucide-react";
import logo from "../../assets/logo.png";
import { apiRequest } from "../../services/api";
import "../../styles/student.css";
import "../../styles/mitra.css";

const menu = [
  { label: "Dashboard", page: "dashboard", icon: LayoutDashboard },
  { label: "Data Siswa", page: "siswa", icon: Users },
  { label: "Jadwal", page: "jadwal", icon: CalendarDays },
  { label: "Pembayaran", page: "pembayaran", icon: CreditCard },
  { label: "Rekap Absensi", page: "absensi", icon: ClipboardList },
  { label: "Profil", page: "profil", icon: UserRound },
];

const pageTitles = {
  dashboard: "Dashboard Admin",
  siswa: "Data Siswa",
  jadwal: "Jadwal Mengajar",
  pembayaran: "Riwayat Pembayaran",
  absensi: "Rekap Absensi",
  profil: "Profil Admin",
};

const pageDescriptions = {
  dashboard: "Selamat datang di dashboard Admin",
  siswa: "Kelola data pendaftaran siswa",
  jadwal: "Kelola jadwal mengajar dan praktik siswa",
  pembayaran: "Kelola transaksi pembayaran siswa",
  absensi: "Kelola dan lihat rekap kehadiran siswa",
  profil: "Informasi akun Admin Anda",
};

const monthNames = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function getStoredUser() {
  try {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
}

function getJakartaDateParts(value) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);

  const result = {};

  parts.forEach((part) => {
    if (part.type !== "literal") {
      result[part.type] = Number(part.value);
    }
  });

  return result;
}

function formatTime(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (!Number.isNaN(date.getTime()) && String(value).includes("T")) {
    return new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(date);
  }

  return String(value).slice(0, 5);
}

function normalizePaymentStatus(value) {
  const status = String(value || "")
    .trim()
    .toLowerCase();

  if (status === "lunas") return "Lunas";
  if (status === "dp") return "DP";

  if (status === "belum bayar" || status === "belum_bayar") {
    return "Belum Bayar";
  }

  return "Belum Ada Data";
}

function PaymentStatusBadge({ status }) {
  const normalizedStatus = normalizePaymentStatus(status);

  const badgeClass =
    normalizedStatus === "Lunas"
      ? "sd-badge--success"
      : normalizedStatus === "DP"
        ? "sd-badge--warning"
        : "";

  return (
    <span className={`sd-badge ${badgeClass}`}>
      {normalizedStatus}
    </span>
  );
}

function StatCard({ icon, label, value }) {
  const Icon = icon;

  return (
    <div className="sd-stat">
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

function RegistrationChart({ data }) {
  const [hovered, setHovered] = useState(null);

  const width = 600;
  const height = 220;
  const pad = 35;

  const chartData =
    Array.isArray(data) && data.length > 0
      ? data
      : monthNames.map((month) => ({ month, val: 0 }));

  const maxVal = Math.max(
    ...chartData.map((item) => Number(item.val) || 0),
    1
  );

  const points = chartData.map((item, index) => ({
    ...item,
    x:
      chartData.length === 1
        ? width / 2
        : pad + (index * (width - 2 * pad)) / (chartData.length - 1),
    y:
      height -
      pad -
      ((Number(item.val) || 0) / maxVal) * (height - 2 * pad),
  }));

  const line = points
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const area = `M ${points[0].x},${height - pad} L ${line.replace(
    / /g,
    " L "
  )} L ${points[points.length - 1].x},${height - pad} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="sd-chart"
      role="img"
      aria-label="Grafik jumlah pendaftaran setiap bulan"
    >
      <defs>
        <linearGradient
          id="sdChartFill"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor="#e99560" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#e99560" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {[0, 0.25, 0.5, 0.75, 1].map((tick, index) => (
        <line
          key={index}
          x1={pad}
          y1={height - pad - tick * (height - 2 * pad)}
          x2={width - pad}
          y2={height - pad - tick * (height - 2 * pad)}
          stroke="#e6eaf2"
        />
      ))}

      <path d={area} fill="url(#sdChartFill)" />

      <polyline
        points={line}
        fill="none"
        stroke="#e99560"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {points.map((point, index) => (
        <g
          key={point.month}
          onMouseEnter={() => setHovered(index)}
          onMouseLeave={() => setHovered(null)}
        >
          <circle
            cx={point.x}
            cy={point.y}
            r={hovered === index ? 7 : 5}
            fill="#ffffff"
            stroke="#e99560"
            strokeWidth="2.5"
          />

          <text
            x={point.x}
            y={height - 8}
            textAnchor="middle"
            fontSize="12"
            fill="#888888"
          >
            {point.month}
          </text>

          {hovered === index && (
            <g>
              <rect
                x={point.x - 19}
                y={Math.max(2, point.y - 32)}
                width="38"
                height="21"
                rx="6"
                fill="#293b63"
              />

              <text
                x={point.x}
                y={Math.max(17, point.y - 17)}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#ffffff"
              >
                {point.val}
              </text>
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}

function DashboardAdmin() {
  const [activePage, setActivePage] = useState("dashboard");
  const [branches, setBranches] = useState([]);
  const [admin] = useState(() => getStoredUser());

  const [summary, setSummary] = useState({
    totalRegistrations: 0,
    activeStudents: 0,
    newRegistrations: 0,
    recentRegistrations: [],
    todaySchedules: [],
    monthlyRegistrations: monthNames.map((month) => ({
      month,
      val: 0,
    })),
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const adminName = admin?.name || "Admin";
  const firstName = adminName.split(" ")[0];
  const adminRole =
    admin?.role === "admin" ? "Admin" : admin?.role || "-";

  useEffect(() => {
    let mounted = true;

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [summaryResult, branchResult] = await Promise.all([
          apiRequest("/reports/summary"),
          apiRequest("/branches"),
        ]);

        if (!summaryResult.success || !branchResult.success) {
          throw new Error("Gagal mengambil data dashboard.");
        }

        const summaryData = summaryResult.data || {};

        const branchData = Array.isArray(branchResult.data)
          ? branchResult.data
          : [];

        const monthlyRows = Array.isArray(
          summaryData.monthly_registrations
        )
          ? summaryData.monthly_registrations
          : [];

        const now = getJakartaDateParts(new Date());

        const currentYearRows = monthlyRows.filter(
          (item) => Number(item.year) === now?.year
        );

        const monthlyMap = new Map(
          currentYearRows.map((item) => [
            Number(item.month),
            Number(item.total || 0),
          ])
        );

        const monthlyRegistrations = monthNames.map((month, index) => ({
          month,
          val: monthlyMap.get(index + 1) || 0,
        }));

        const newRegistrations = monthlyMap.get(now?.month) || 0;

        if (!mounted) return;

        setBranches(branchData);

        setSummary({
          totalRegistrations: Number(summaryData.total_pendaftar || 0),
          activeStudents: Number(summaryData.total_students || 0),
          newRegistrations,
          recentRegistrations: Array.isArray(
            summaryData.recent_registrations
          )
            ? summaryData.recent_registrations
            : [],
          todaySchedules: Array.isArray(summaryData.today_schedules)
            ? summaryData.today_schedules
            : [],
          monthlyRegistrations,
        });
      } catch (err) {
        if (mounted) {
          setError(err.message || "Gagal memuat dashboard.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      mounted = false;
    };
  }, []);

  const getBranchName = (branchName) => {
    if (!branchName) return "-";

    const branch = branches.find(
      (item) =>
        String(item.name || "").toLowerCase() ===
        String(branchName).toLowerCase()
    );

    return branch?.name || branchName;
  };

  const mainBranch = branches.find((branch) => branch.is_main);

  const handleMenuClick = (page) => {
    setActivePage(page);
    window.scrollTo(0, 0);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const renderDashboard = () => (
    <>
      <section className="sd-stats">
        <StatCard
          icon={UsersRound}
          label="Total Pendaftar"
          value={summary.totalRegistrations}
        />

        <StatCard
          icon={FolderPlus}
          label="Pendaftaran Bulan Ini"
          value={summary.newRegistrations}
        />

        <StatCard
          icon={ClipboardCheck}
          label="Total Siswa Aktif"
          value={summary.activeStudents}
        />
      </section>

      <div className="sd-mitra-grid">
        <div className="sd-mitra-col">
          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Data Pendaftaran Terbaru</h2>
              <p>Daftar siswa yang baru melakukan pendaftaran.</p>
            </div>

            {summary.recentRegistrations.length === 0 ? (
              <p className="sd-empty">Belum ada pendaftaran baru.</p>
            ) : (
              <div className="sd-table-wrap">
                <table className="sd-table">
                  <thead>
                    <tr>
                      <th>Nama</th>
                      <th>Paket</th>
                      <th>Cabang</th>
                      <th>Status Pembayaran</th>
                    </tr>
                  </thead>

                  <tbody>
                    {summary.recentRegistrations.map((item) => (
                      <tr key={item.id}>
                        <td>{item.student_name || "-"}</td>
                        <td>{item.package_name || "-"}</td>
                        <td>{getBranchName(item.branch_name)}</td>
                        <td>
                          <PaymentStatusBadge
                            status={item.payment_status}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <button
              className="sd-inline-link"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontFamily: "inherit",
              }}
              onClick={() => handleMenuClick("siswa")}
            >
              Lihat Semua <ArrowRight size={15} />
            </button>
          </section>

          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Grafik Pendaftaran</h2>
              <p>
                Jumlah pendaftar setiap bulan pada tahun {nowYear()}.
              </p>
            </div>

            <RegistrationChart data={summary.monthlyRegistrations} />
          </section>
        </div>

        <section className="sd-panel">
          <div className="sd-panel__heading">
            <h2>Jadwal Hari Ini</h2>
            <p>Agenda kelas yang terjadwal hari ini.</p>
          </div>

          {summary.todaySchedules.length === 0 ? (
            <p className="sd-empty">Belum ada jadwal hari ini.</p>
          ) : (
            <ul className="sd-today-list">
              {summary.todaySchedules.map((item) => (
                <li key={item.id}>
                  <div className="sd-today-list__icon">
                    <Clock size={18} />
                  </div>

                  <div className="sd-today-list__text">
                    <strong>
                      {formatTime(item.start_time)} -{" "}
                      {formatTime(item.end_time)}
                    </strong>

                    <span>
                      {item.student_name || item.title || "Jadwal siswa"}
                    </span>

                    <span>{getBranchName(item.branch_name)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <button
            className="sd-inline-link"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontFamily: "inherit",
              marginTop: "18px",
            }}
            onClick={() => handleMenuClick("jadwal")}
          >
            Lihat Semua <ArrowRight size={15} />
          </button>
        </section>
      </div>
    </>
  );

  const renderContent = () => {
    switch (activePage) {
      case "dashboard":
        if (loading) {
          return <p className="sd-empty">Memuat data dashboard...</p>;
        }

        if (error) {
          return (
            <section className="sd-panel">
              <p className="sd-empty">{error}</p>

              <button
                type="button"
                className="sd-inline-link"
                onClick={() => window.location.reload()}
              >
                Coba Lagi
              </button>
            </section>
          );
        }

        return renderDashboard();

      case "siswa":
        return <AdminRegistrations />;

      case "jadwal":
        return <AdminSchedules />;

      case "pembayaran":
        return <AdminPayments />;

      case "absensi":
        return <AdminAttendance />;

      case "profil":
        return (
          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Informasi Akun Admin</h2>
              <p>Data profil Anda sebagai Admin NAILAH JAYA</p>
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
                {adminName.charAt(0).toUpperCase()}
              </div>

              <div>
                <h3>{adminName}</h3>
                <span>
                  {adminRole} · {mainBranch?.name || "-"}
                </span>
              </div>
            </div>

            <div className="sd-profile-grid">
              <div className="sd-info">
                <p>Email</p>
                <strong>
                  <Mail size={15} /> {admin?.email || "-"}
                </strong>
              </div>

              <div className="sd-info">
                <p>Nomor Telepon</p>
                <strong>
                  <Phone size={15} /> {admin?.phone || "-"}
                </strong>
              </div>

              <div className="sd-info">
                <p>Cabang Utama</p>
                <strong>
                  <MapPin size={15} /> {mainBranch?.name || "-"}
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
    <div className="sd-layout sd-admin-layout">
      <aside className="sd-sidebar">
        <div className="sd-sidebar__brand">
          <img src={logo} alt="Logo NAILAH JAYA" />
          <h2>NAILAH JAYA</h2>
        </div>

        <nav className="sd-sidebar__menu">
          {menu.map(({ label, page, icon: Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => handleMenuClick(page)}
              className={`sd-sidebar__link sd-sidebar__btn${
                activePage === page ? " is-active" : ""
              }`}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <Link
          to="/"
          className="sd-sidebar__logout"
          onClick={handleLogout}
        >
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
                    <span role="img" aria-label="melambaikan tangan">
                      👋
                    </span>
                  </>
                ) : (
                  pageTitles[activePage]
                )}
              </h1>

              <p>{pageDescriptions[activePage]}</p>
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

            <div className="sd-topbar__initial">
              {firstName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {renderContent()}

        {activePage !== "dashboard" && (
          <button
            type="button"
            onClick={() => handleMenuClick("dashboard")}
            className="sd-back"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontFamily: "inherit",
              marginTop: "16px",
            }}
          >
            <ArrowLeft size={17} /> Kembali ke Dashboard
          </button>
        )}
      </main>
    </div>
  );
}

function nowYear() {
  return (
    getJakartaDateParts(new Date())?.year ||
    new Date().getFullYear()
  );
}

export default DashboardAdmin;
