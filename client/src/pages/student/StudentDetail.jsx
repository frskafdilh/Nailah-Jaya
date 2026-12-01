import { useEffect, useState } from "react";
import {
  Link,
  useSearchParams,
  useNavigate,
  useLocation,
} from "react-router-dom";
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
import { apiRequest } from "../../services/api";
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

function formatDate(value) {
  if (!value) return "-";

  const dateString = String(value).slice(0, 10);
  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatTime(value) {
  return value ? String(value).slice(0, 5) : "-";
}

function formatCurrency(value) {
  const amount = Number(value || 0);

  if (!Number.isFinite(amount)) return "-";

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getRegistrationStatus(registration) {
  if (!registration) return "Belum Terdaftar";
  if (registration.is_access_blocked) return "Akses Dibatasi";

  const status = String(registration.status || "").toLowerCase();

  const labels = {
    aktif: "Aktif",
    active: "Aktif",
    diterima: "Diterima",
    menunggu: "Menunggu",
    pending: "Menunggu",
    ditolak: "Ditolak",
    rejected: "Ditolak",
  };

  return labels[status] || registration.status || "Belum Tersedia";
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
    }

    return {
      ...registration,
      remaining,
      paymentStatus,
    };
  });
}

function getBillingLabel(status) {
  const labels = {
    dp: "DP",
    lunas: "Lunas",
    belum_bayar: "Belum Bayar",
  };

  return labels[status] || "Belum Bayar";
}

function getVerificationLabel(status) {
  const labels = {
    pending: "Menunggu Verifikasi",
    terverifikasi: "Terverifikasi",
    ditolak: "Ditolak",
  };

  return labels[String(status || "").toLowerCase()] || "Belum Tersedia";
}

function StudentDetail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const activeTab = searchParams.get("tab") || "pendaftaran";

  const [student, setStudent] = useState({
    name: getStoredUser().name || "Siswa",
    email: getStoredUser().email || "-",
    phone: getStoredUser().phone || "-",
  });

  const [registration, setRegistration] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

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

  useEffect(() => {
    let isMounted = true;

    async function fetchStudentData() {
      setLoading(true);
      setLoadError("");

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

      let successCount = 0;

      if (profileResult.status === "fulfilled") {
        successCount += 1;

        const profile = getResponseData(profileResult.value);

        if (profile) {
          setStudent({
            name: profile.name || getStoredUser().name || "Siswa",
            email: profile.email || getStoredUser().email || "-",
            phone: profile.phone || getStoredUser().phone || "-",
          });
        }
      }

      if (registrationResult.status === "fulfilled") {
        successCount += 1;

        const data = getResponseData(registrationResult.value);
        const list = Array.isArray(data) ? data : [];

        setRegistration(list[0] || null);
      } else {
        setRegistration(null);
      }

      if (scheduleResult.status === "fulfilled") {
        successCount += 1;

        const data = getResponseData(scheduleResult.value);
        setSchedules(Array.isArray(data) ? data : []);
      } else {
        setSchedules([]);
      }

      if (attendanceResult.status === "fulfilled") {
        successCount += 1;

        const data = getResponseData(attendanceResult.value);
        setAttendance(Array.isArray(data) ? data : []);
      } else {
        setAttendance([]);
      }

      if (paymentResult.status === "fulfilled") {
        successCount += 1;

        const data = getResponseData(paymentResult.value);
        setPayments(Array.isArray(data) ? data : []);
      } else {
        setPayments([]);
      }

      if (successCount === 0) {
        setLoadError(
          "Data belum dapat dimuat. Silakan login kembali."
        );
      }

      setLoading(false);
    }

    fetchStudentData();

    return () => {
      isMounted = false;
    };
  }, []);

  const studentPackage =
    registration?.package_name ||
    registration?.package_code ||
    "Belum membeli paket";

  const courseStatus = getRegistrationStatus(registration);

  const registrationPaymentList = calculateRegistrationPayments(payments);

  const currentRegistrationPayment = registration
    ? registrationPaymentList.find(
        (item) => String(item.registrationId) === String(registration.id)
      )
    : null;

  const displayedPayment =
    currentRegistrationPayment || registrationPaymentList[0] || null;

  const paymentStatus = displayedPayment
    ? getBillingLabel(displayedPayment.paymentStatus)
    : "Belum Bayar";

  const latestPayment = payments[0] || null;
  const hasPendingPayment = payments.some(
  (payment) =>
    String(payment.registration_id) === String(registration?.id) &&
    String(payment.verification_status).toLowerCase() === "pending"
);

const canPayInstallment =
  displayedPayment?.paymentStatus === "dp" &&
  displayedPayment.remaining > 0 &&
  !hasPendingPayment &&
  String(registration?.status).toLowerCase() === "diterima";

  const latestSchedule = schedules.find((item) => {
    const status = String(item.status || "").toLowerCase();

    return !["dibatalkan", "cancelled", "canceled"].includes(status);
  });

  const presentCount = attendance.filter(
    (item) => String(item.status || "").toLowerCase() === "hadir"
  ).length;

  const totalAttendance = attendance.length;
  const recentAttendance = attendance.slice(0, 5);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  }

  function handlePayInstallment() {
  if (!registration || !displayedPayment) return;

  navigate("/payment", {
    state: {
      paymentMode: "pelunasan",
      registration: {
        ...registration,
        name: student.name,
        phone: student.phone,
      },
      selectedPackage: {
        id: registration.package_id,
        name: displayedPayment.packageName,
        price: displayedPayment.packagePrice,
        duration: registration.duration || "-",
      },
      remainingAmount: displayedPayment.remaining,
    },
  });
}

  function renderScheduleList() {
    if (loading) {
      return <p className="sd-empty">Memuat jadwal latihan...</p>;
    }

    if (schedules.length === 0) {
      return <p className="sd-empty">Belum ada jadwal latihan.</p>;
    }

    return schedules.map((item) => (
      <div className="sd-schedule-card" key={item.id}>
        <div className="sd-schedule-card__date">
          <CalendarDays size={24} />
        </div>

        <div className="sd-schedule-card__content">
          <span className="sd-schedule-card__status">
            {item.status || "Terjadwal"}
          </span>

          <h3>{formatDate(item.schedule_date)}</h3>

          <p>
            <Clock size={15} />
            {formatTime(item.start_time)} - {formatTime(item.end_time)}
          </p>

          <p>
            <UserRound size={15} />
            {item.instructor_name || "Instruktur belum ditentukan"}
          </p>

          <p>
            <MapPin size={15} />
            {item.branch_address ||
              item.branch_name ||
              "Lokasi belum tersedia"}
          </p>
        </div>
      </div>
    ));
  }

  function renderAttendanceTable(items) {
    if (loading) {
      return <p className="sd-empty">Memuat riwayat absensi...</p>;
    }

    if (items.length === 0) {
      return <p className="sd-empty">Belum ada riwayat absensi.</p>;
    }

    return (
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
            {items.map((item, index) => {
              const isPresent =
                String(item.status || "").toLowerCase() === "hadir";

              return (
                <tr key={item.id || index}>
                  <td>{index + 1}</td>
                  <td>
                    {formatDate(item.schedule_date || item.recorded_at)}
                  </td>
                  <td>
                    {formatTime(item.start_time)} -{" "}
                    {formatTime(item.end_time)}
                  </td>
                  <td>
                    <span
                      className={`sd-badge ${
                        isPresent ? "sd-badge--success" : ""
                      }`}
                    >
                      {isPresent && <CheckCircle size={13} />}
                      {item.status || "Belum Tersedia"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  function renderPaymentTable() {
    if (loading) {
      return <p className="sd-empty">Memuat riwayat pembayaran...</p>;
    }

    if (payments.length === 0) {
      return <p className="sd-empty">Belum ada riwayat pembayaran.</p>;
    }

    return (
      <div className="sd-table-wrap">
        <table className="sd-table">
          <thead>
            <tr>
              <th>No.</th>
              <th>Tanggal</th>
              <th>Deskripsi</th>
              <th>Jenis Pembayaran</th>
              <th>Jumlah</th>
              <th>Status Tagihan</th>
              <th>Status Verifikasi</th>
            </tr>
          </thead>

          <tbody>
            {payments.map((item, index) => {
              const registrationPayment = registrationPaymentList.find(
                (summary) =>
                  String(summary.registrationId) ===
                  String(item.registration_id)
              );

              const billingStatus = registrationPayment
                ? registrationPayment.paymentStatus
                : "belum_bayar";

              const verificationStatus = String(
                item.verification_status || ""
              ).toLowerCase();

              return (
                <tr key={item.id || index}>
                  <td>{index + 1}</td>
                  <td>{formatDate(item.paid_at)}</td>
                  <td>{item.package_name || "Pembayaran Kursus"}</td>
                  <td>{item.payment_type || "-"}</td>
                  <td>{formatCurrency(item.amount)}</td>
                  <td>
                    <span className="sd-badge">
                      {getBillingLabel(billingStatus)}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`sd-badge ${
                        verificationStatus === "terverifikasi"
                          ? "sd-badge--success"
                          : ""
                      }`}
                    >
                      {getVerificationLabel(verificationStatus)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  const renderContent = () => {
    if (activeTab === "jadwal") {
      return (
        <section className="sd-panel">
          <div className="sd-panel__heading">
            <h2>Jadwal Latihan Mengemudi</h2>
            <p>Daftar jadwal latihan yang sudah ditentukan.</p>
          </div>

          {renderScheduleList()}
        </section>
      );
    }

    if (activeTab === "absensi") {
      return (
        <section className="sd-panel">
          <div className="sd-panel__heading">
            <h2>Riwayat Kehadiran</h2>
            <p>Catatan kehadiran selama mengikuti latihan.</p>
          </div>

          <div className="sd-summary-grid">
            <div className="sd-summary-card">
              <span>Total Pertemuan</span>
              <strong>{loading ? "..." : totalAttendance}</strong>
            </div>

            <div className="sd-summary-card">
              <span>Total Kehadiran</span>
              <strong>{loading ? "..." : presentCount}</strong>
            </div>
          </div>

          {renderAttendanceTable(attendance)}
        </section>
      );
    }

    if (activeTab === "pembayaran") {
      return (
        <section className="sd-panel">
          <div className="sd-panel__heading">
            <h2>Riwayat Pembayaran</h2>
            <p>Informasi transaksi pembayaran kursus kamu.</p>
          </div>

          {loading ? (
            <p className="sd-empty">Memuat ringkasan pembayaran...</p>
          ) : displayedPayment ? (
            <div className="sd-payment-summary">
              <div className="sd-payment-summary__icon">
                <Wallet size={25} />
              </div>

              <div>
                <span>Status Tagihan</span>
                <h3>{paymentStatus}</h3>
                <p>
                  Total terbayar:{" "}
                  {formatCurrency(displayedPayment.totalPaid)}
                </p>
                <p>
                  Sisa tagihan:{" "}
                  {formatCurrency(displayedPayment.remaining)}
                </p>
                <p>
                  Harga paket:{" "}
                  {formatCurrency(displayedPayment.packagePrice)}
                </p>
              </div>
            </div>
          ) : (
            <div className="sd-payment-summary">
              <div className="sd-payment-summary__icon">
                <Wallet size={25} />
              </div>

              <div>
                <span>Status Tagihan</span>
                <h3>Belum Bayar</h3>
                <p>Belum ada transaksi pembayaran untuk pendaftaran ini.</p>
              </div>
            </div>
          )}

          {renderPaymentTable()}
        </section>
      );
    }

    if (activeTab === "profil") {
      return (
        <section className="sd-panel">
          <div className="sd-panel__heading">
            <h2>Informasi Profil</h2>
            <p>Informasi akun siswa yang terdaftar.</p>
          </div>

          {loading ? (
            <p className="sd-empty">Memuat informasi profil...</p>
          ) : (
            <>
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
                  <strong>
                    <Mail size={15} /> {student.email}
                  </strong>
                </div>

                <div className="sd-info">
                  <p>Nomor Telepon</p>
                  <strong>
                    <Phone size={15} /> {student.phone}
                  </strong>
                </div>

                <div className="sd-info">
                  <p>Paket Kursus</p>
                  <strong>
                    <Car size={15} /> {studentPackage}
                  </strong>
                </div>
              </div>
            </>
          )}
        </section>
      );
    }

    return (
      <>
        <section className="sd-panel">
          <div className="sd-panel__heading">
            <h2>Informasi Paket Kursus</h2>
            <p>Informasi pendaftaran dan status pembelajaran kamu.</p>
          </div>

          {loading ? (
            <p className="sd-empty">Memuat informasi kursus...</p>
          ) : (
            <>
              <div className="sd-info-grid">
                <div className="sd-info">
                  <p>Nama Siswa</p>
                  <strong>{student.name}</strong>
                </div>

                <div className="sd-info">
                  <p>Paket Kursus</p>
                  <strong>{studentPackage}</strong>
                </div>

                <div className="sd-info">
                  <p>Status Kursus</p>
                  <span className="sd-badge">{courseStatus}</span>
                </div>

                <div className="sd-info">
                  <p>Status Pembayaran</p>
                  <span className="sd-badge">{paymentStatus}</span>
                </div>
              </div>

              {displayedPayment && (
                <div className="sd-info-grid">
                  <div className="sd-info">
                    <p>Total Terbayar</p>
                    <strong>
                      {formatCurrency(displayedPayment.totalPaid)}
                    </strong>
                  </div>

                  <div className="sd-info">
                    <p>Sisa Tagihan</p>
                    <strong>
                      {formatCurrency(displayedPayment.remaining)}
                    </strong>
                  </div>
                </div>
              )}

              {canPayInstallment && (
  <div className="sd-payment-summary">
    <div>
      <h3>Sisa Pembayaran</h3>
      <p>
        Kamu masih memiliki tagihan sebesar{" "}
        <strong>
          {formatCurrency(displayedPayment.remaining)}
        </strong>
      </p>

      <button
        type="button"
        className="payment-button"
        onClick={handlePayInstallment}
      >
        Bayar Pelunasan
      </button>
    </div>
  </div>
)}

{hasPendingPayment && (
  <p className="sd-empty">
    Pembayaran kamu sedang menunggu verifikasi Admin.
  </p>
)}

              <div className="sd-progress">
                <div className="sd-progress__head">
                  <h3>Progres Pembelajaran</h3>
                  <strong>Belum tersedia</strong>
                </div>

                <div className="sd-progress__track">
                  <div
                    className="sd-progress__fill"
                    style={{ width: "0%" }}
                  />
                </div>
              </div>
            </>
          )}
        </section>

        <section className="sd-panel">
          <div className="sd-panel__heading">
            <h2>Jadwal Latihan Berikutnya</h2>
          </div>

          {loading ? (
            <p className="sd-empty">Memuat jadwal...</p>
          ) : latestSchedule ? (
            <div className="sd-schedule">
              <div className="sd-schedule__icon">
                <CalendarDays size={22} />
              </div>

              <div>
                <h4>{formatDate(latestSchedule.schedule_date)}</h4>
                <p>
                  <Clock size={14} />
                  {formatTime(latestSchedule.start_time)} -{" "}
                  {formatTime(latestSchedule.end_time)}
                </p>
              </div>
            </div>
          ) : (
            <p className="sd-empty">Belum ada jadwal latihan.</p>
          )}

          <Link to="/student/detail?tab=jadwal" className="sd-inline-link">
            Lihat semua jadwal latihan
          </Link>
        </section>

        <section className="sd-panel">
          <div className="sd-panel__heading">
            <h2>Riwayat Presensi</h2>
          </div>

          {renderAttendanceTable(recentAttendance)}

          <Link to="/student/detail?tab=absensi" className="sd-inline-link">
            Lihat semua riwayat absensi
          </Link>
        </section>
      </>
    );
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
              : location.pathname === to;

            return (
              <Link
                key={label}
                to={to || `/student/detail?tab=${tab}`}
                className={`sd-sidebar__link ${
                  isActive ? "is-active" : ""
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
              <h1>{pageTitles[activeTab] || "Detail Kursus"}</h1>
              <p>
                {pageDescriptions[activeTab] || "Halaman detail kursus Anda"}
              </p>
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
              <span className="sd-topbar__initial">
                {student.name.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        </header>

        {loadError && <p className="sd-empty">{loadError}</p>}

        {renderContent()}

        <Link to="/student/dashboard" className="sd-back">
          <ArrowLeft size={17} /> Kembali ke Dashboard
        </Link>
      </main>
    </div>
  );
}

export default StudentDetail;
