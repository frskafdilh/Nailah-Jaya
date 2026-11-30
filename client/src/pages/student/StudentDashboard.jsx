import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
  Wallet,
} from "lucide-react";
import { apiRequest } from "../../services/api";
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

function getResponseData(result) {
  return result?.data ?? result;
}

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
}

function formatDate(dateValue) {
  if (!dateValue) return "-";

  const dateString = String(dateValue).slice(0, 10);
  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatTime(timeValue) {
  if (!timeValue) return "";

  return String(timeValue).slice(0, 5);
}

function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function getRegistrationStatus(registration) {
  if (!registration) return "Belum Terdaftar";

  if (registration.is_access_blocked) {
    return "Akses Dibatasi";
  }

  const status = String(registration.status || "").toLowerCase();

  const statusLabels = {
    aktif: "Aktif",
    active: "Aktif",
    diterima: "Diterima",
    menunggu: "Menunggu",
    pending: "Menunggu",
    ditolak: "Ditolak",
    rejected: "Ditolak",
  };

  return statusLabels[status] || registration.status || "Belum Tersedia";
}

function getBillingLabel(status) {
  const labels = {
    dp: "DP",
    lunas: "Lunas",
    belum_bayar: "Belum Bayar",
    belum_ada_tagihan: "Belum Ada Tagihan",
    tidak_tersedia: "Tidak Tersedia",
  };

  return labels[status] || "Tidak Tersedia";
}

function calculateRegistrationPayments(payments) {
  const grouped = new Map();

  payments.forEach((payment) => {
    if (
      payment.registration_id === null ||
      payment.registration_id === undefined
    ) {
      return;
    }

    const key = String(payment.registration_id);

    if (!grouped.has(key)) {
      grouped.set(key, {
        registrationId: payment.registration_id,
        packageName: payment.package_name || "-",
        packagePrice: Number(payment.package_price || 0),
        totalPaid: 0,
      });
    }

    const registration = grouped.get(key);

    if (payment.package_name) {
      registration.packageName = payment.package_name;
    }

    if (Number(payment.package_price) > 0) {
      registration.packagePrice = Number(payment.package_price);
    }

    if (
      String(payment.verification_status || "").toLowerCase() ===
      "terverifikasi"
    ) {
      registration.totalPaid += Number(payment.amount || 0);
    }
  });

  return Array.from(grouped.values()).map((registration) => {
    const remaining = Math.max(
      0,
      registration.packagePrice - registration.totalPaid
    );

    let paymentStatus = "belum_bayar";

    if (
      registration.packagePrice > 0 &&
      registration.totalPaid >= registration.packagePrice
    ) {
      paymentStatus = "lunas";
    } else if (
      registration.packagePrice > 0 &&
      registration.totalPaid > 0
    ) {
      paymentStatus = "dp";
    } else if (registration.packagePrice <= 0) {
      paymentStatus = "belum_ada_tagihan";
    }

    return {
      ...registration,
      remaining,
      paymentStatus,
    };
  });
}

function createEmptyRegistrationPayment(registration) {
  const packagePrice = Number(registration?.package_price || 0);

  return {
    registrationId: registration?.id,
    packageName:
      registration?.package_name || registration?.package_code || "-",
    packagePrice,
    totalPaid: 0,
    remaining: packagePrice,
    paymentStatus:
      packagePrice > 0 ? "belum_bayar" : "belum_ada_tagihan",
  };
}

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
  const navigate = useNavigate();

  const [studentName, setStudentName] = useState(
    getStoredUser().name || "Siswa"
  );
  const [registration, setRegistration] = useState(null);
  const [payments, setPayments] = useState([]);
  const [paymentsLoaded, setPaymentsLoaded] = useState(false);
  const [nextSchedule, setNextSchedule] = useState("");
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const firstName = studentName.trim().split(/\s+/)[0] || "Siswa";

  const studentPackage =
    registration?.package_name ||
    registration?.package_code ||
    "Belum membeli paket";

  const studentStatus = getRegistrationStatus(registration);

  const registrationPaymentList = calculateRegistrationPayments(payments);

  const matchedRegistrationPayment = registration
    ? registrationPaymentList.find(
        (item) => String(item.registrationId) === String(registration.id)
      )
    : null;

  let displayedPayment = matchedRegistrationPayment;

  if (!registration && registrationPaymentList.length > 0) {
    displayedPayment = registrationPaymentList[0];
  }

  if (registration && paymentsLoaded && !matchedRegistrationPayment) {
    displayedPayment = createEmptyRegistrationPayment(registration);
  }

  const paymentStatus = !paymentsLoaded
    ? "Tidak Tersedia"
    : displayedPayment
      ? getBillingLabel(displayedPayment.paymentStatus)
      : "Belum Ada Tagihan";

  const paymentTone =
    paymentStatus === "Lunas"
      ? "success"
      : paymentStatus === "DP"
        ? "warning"
        : "default";

  useEffect(() => {
    let isMounted = true;

    async function fetchDashboard() {
      setLoading(true);
      setErrorMessage("");

      const results = await Promise.allSettled([
        apiRequest("/profile"),
        apiRequest("/registrations/me"),
        apiRequest("/schedules/my"),
        apiRequest("/attendance/my"),
        apiRequest("/payments/my"),
      ]);

      if (!isMounted) return;

      const [
        profileResult,
        registrationResult,
        scheduleResult,
        attendanceResult,
        paymentResult,
      ] = results;

      let successfulRequests = 0;

      if (profileResult.status === "fulfilled") {
        successfulRequests += 1;

        const profile = getResponseData(profileResult.value);

        if (profile?.name) {
          setStudentName(profile.name);
        }
      }

      if (registrationResult.status === "fulfilled") {
        successfulRequests += 1;

        const registrations = getResponseData(registrationResult.value);
        const registrationList = Array.isArray(registrations)
          ? registrations
          : [];

        setRegistration(registrationList[0] || null);
      } else {
        setRegistration(null);
      }

      if (scheduleResult.status === "fulfilled") {
        successfulRequests += 1;

        const schedules = getResponseData(scheduleResult.value);
        const scheduleList = Array.isArray(schedules) ? schedules : [];

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const upcomingSchedule = scheduleList
          .filter((schedule) => {
            if (!schedule.schedule_date) return false;

            const scheduleDate = new Date(
              `${String(schedule.schedule_date).slice(0, 10)}T00:00:00`
            );

            const status = String(schedule.status || "").toLowerCase();

            return (
              !Number.isNaN(scheduleDate.getTime()) &&
              scheduleDate >= today &&
              !["dibatalkan", "cancelled", "canceled"].includes(status)
            );
          })
          .sort((a, b) => {
            const dateA = `${a.schedule_date} ${a.start_time || ""}`;
            const dateB = `${b.schedule_date} ${b.start_time || ""}`;
            return dateA.localeCompare(dateB);
          })[0];

        if (upcomingSchedule) {
          const date = formatDate(upcomingSchedule.schedule_date);
          const time = formatTime(upcomingSchedule.start_time);

          setNextSchedule(`${date}${time ? `, ${time}` : ""}`);
        } else {
          setNextSchedule("");
        }
      } else {
        setNextSchedule("");
      }

      if (attendanceResult.status === "fulfilled") {
        successfulRequests += 1;

        const attendance = getResponseData(attendanceResult.value);
        const attendanceList = Array.isArray(attendance) ? attendance : [];

        setRecentActivities(
          attendanceList.slice(0, 5).map((item) => ({
            id: item.id,
            date: formatDate(item.schedule_date || item.recorded_at),
            activity: item.schedule_title || "Kegiatan Latihan",
            status: item.status || "Belum Tersedia",
          }))
        );
      } else {
        setRecentActivities([]);
      }

      if (paymentResult.status === "fulfilled") {
        successfulRequests += 1;

        const paymentData = getResponseData(paymentResult.value);

        setPayments(Array.isArray(paymentData) ? paymentData : []);
        setPaymentsLoaded(true);
      } else {
        setPayments([]);
        setPaymentsLoaded(false);
      }

      if (successfulRequests === 0) {
        setErrorMessage(
          "Data dashboard belum dapat dimuat. Silakan login kembali."
        );
      }

      setLoading(false);
    }

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  }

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
                label === "Dashboard" ? " is-active" : ""
              }`}
            >
              <Icon size={19} />
              <span>{label}</span>
            </Link>
          ))}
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

        {errorMessage && <p className="sd-empty">{errorMessage}</p>}

        <section className="sd-stats">
          <StatCard
            icon={Car}
            label="Paket Kursus"
            value={loading ? "Memuat..." : studentPackage}
          />

          <StatCard
            icon={CheckCircle}
            label="Status Kursus"
            value={loading ? "Memuat..." : studentStatus}
            tone={studentStatus === "Aktif" ? "success" : "default"}
          />

          <StatCard
            icon={Wallet}
            label="Status Pembayaran"
            value={loading ? "Memuat..." : paymentStatus}
            tone={loading ? "default" : paymentTone}
          />

          <StatCard
            icon={CalendarDays}
            label="Jadwal Berikutnya"
            value={loading ? "Memuat..." : nextSchedule || "Belum Tersedia"}
          />
        </section>

        {paymentsLoaded && displayedPayment && (
          <section className="sd-panel">
            <div className="sd-panel__heading">
              <h2>Ringkasan Pembayaran</h2>
              <Link
                to="/student/detail?tab=pembayaran"
                className="sd-link"
              >
                Lihat Detail <ArrowRight size={15} />
              </Link>
            </div>

            <div className="sd-info-grid">
              <div className="sd-info">
                <p>Total Terbayar</p>
                <strong>{formatCurrency(displayedPayment.totalPaid)}</strong>
              </div>

              <div className="sd-info">
                <p>Sisa Tagihan</p>
                <strong>{formatCurrency(displayedPayment.remaining)}</strong>
              </div>

              <div className="sd-info">
                <p>Harga Paket</p>
                <strong>
                  {formatCurrency(displayedPayment.packagePrice)}
                </strong>
              </div>

              <div className="sd-info">
                <p>Status Tagihan</p>
                <strong>
                  {getBillingLabel(displayedPayment.paymentStatus)}
                </strong>
              </div>
            </div>
          </section>
        )}

        <section className="sd-panel">
          <div className="sd-panel__heading">
            <h2>Riwayat Terbaru</h2>
            <Link to="/student/detail?tab=absensi" className="sd-link">
              Lihat Semua <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <p className="sd-empty">Memuat riwayat kegiatan...</p>
          ) : recentActivities.length === 0 ? (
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
                  {recentActivities.map((item, index) => (
                    <tr key={item.id || `${item.date}-${index}`}>
                      <td>{item.date}</td>
                      <td>{item.activity}</td>
                      <td>
                        <span
                          className={`sd-badge ${
                            String(item.status).toLowerCase() === "hadir"
                              ? "sd-badge--success"
                              : ""
                          }`}
                        >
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