import { useEffect, useMemo, useState } from "react";
import {
  CreditCard,
  Search,
  CheckCircle,
  Clock,
  XCircle,
  Banknote,
  Eye,
  X,
  RefreshCw,
  Users,
  Wallet,
} from "lucide-react";
import { apiRequest } from "../../services/api";

const normalizePayment = (item) => ({
  id: item.id,
  registrationId: item.registration_id,
  name: item.student_name || item.name || "Nama tidak tersedia",
  package: item.package_name || item.package || "-",
  packagePrice: Number(item.package_price || 0),
  amount: Number(item.amount || 0),
  method: item.payment_type || item.method || "-",
  date: item.payment_date || item.paid_at || item.created_at || null,
  status: String(item.verification_status || "pending").toLowerCase(),
  notes: item.notes || "-",
  studentId: item.student_id,
  branch: item.branch_name || "-",
});

const statusLabels = {
  pending: "Menunggu Verifikasi",
  terverifikasi: "Terverifikasi",
  ditolak: "Ditolak",
};

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDate = (dateString) => {
  if (!dateString) return "-";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
};

function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");
  const [selectedPaymentId, setSelectedPaymentId] = useState(null);
  const [pendingChange, setPendingChange] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadPayments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/payments");

      const rows = Array.isArray(response.data)
        ? response.data
        : response.data?.rows || [];

      setPayments(rows.map(normalizePayment));
    } catch (err) {
      setError(err.message || "Gagal mengambil data pembayaran.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  // Menggabungkan seluruh transaksi berdasarkan pendaftaran.
  // Hanya transaksi terverifikasi yang dihitung sebagai pembayaran.
  const registrationPayments = useMemo(() => {
    const grouped = new Map();

    payments.forEach((payment) => {
      const key = payment.registrationId;

      if (key === null || key === undefined) return;

      if (!grouped.has(key)) {
        grouped.set(key, {
          registrationId: key,
          name: payment.name,
          package: payment.package,
          packagePrice: payment.packagePrice,
          totalPaid: 0,
          remaining: payment.packagePrice,
          paymentStatus: "belum_bayar",
          branch: payment.branch,
        });
      }

      const registration = grouped.get(key);

      if (payment.packagePrice > 0) {
        registration.packagePrice = payment.packagePrice;
      }

      if (payment.status === "terverifikasi") {
        registration.totalPaid += payment.amount;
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
  }, [payments]);

  const registrationStatusMap = useMemo(() => {
    return new Map(
      registrationPayments.map((registration) => [
        registration.registrationId,
        registration,
      ])
    );
  }, [registrationPayments]);

  const dpStudents = registrationPayments.filter(
    (registration) => registration.paymentStatus === "dp"
  );

  const totalDp = dpStudents.length;

  const totalLunas = registrationPayments.filter(
    (registration) => registration.paymentStatus === "lunas"
  ).length;

  const totalPayments = payments.length;

  const verifiedPayments = payments.filter(
    (payment) => payment.status === "terverifikasi"
  );

  const totalIncome = verifiedPayments.reduce(
    (total, payment) => total + payment.amount,
    0
  );

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        payment.name.toLowerCase().includes(keyword) ||
        payment.package.toLowerCase().includes(keyword) ||
        String(payment.id).includes(keyword) ||
        String(payment.registrationId).includes(keyword);

      const matchesFilter =
        filter === "Semua" || payment.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [payments, search, filter]);

  const selectedPayment = payments.find(
    (payment) => payment.id === selectedPaymentId
  );

  const selectedRegistration = selectedPayment
    ? registrationStatusMap.get(selectedPayment.registrationId)
    : null;

  const requestStatusChange = (payment, newStatus) => {
    if (payment.status === newStatus) return;

    setPendingChange({
      id: payment.id,
      name: payment.name,
      oldStatus: payment.status,
      newStatus,
      amount: payment.amount,
    });
  };

  const confirmStatusChange = async () => {
    if (!pendingChange || saving) return;

    try {
      setSaving(true);
      setError("");
      setNotice("");

      await apiRequest(`/payments/${pendingChange.id}/verify`, {
        method: "PUT",
        body: JSON.stringify({
          action: pendingChange.newStatus,
          notes:
            pendingChange.newStatus === "terverifikasi"
              ? "Pembayaran telah diverifikasi oleh admin."
              : "Pembayaran ditolak oleh admin.",
        }),
      });

      setNotice(
        `Status pembayaran ${pendingChange.name} berhasil diperbarui.`
      );

      setPendingChange(null);

      await loadPayments();
    } catch (err) {
      setError(err.message || "Gagal memperbarui status pembayaran.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Manajemen Pembayaran</h1>
          <p style={styles.subtitle}>
            Kelola pembayaran dan pantau status tagihan peserta kursus.
          </p>
        </div>

        <button
          type="button"
          onClick={loadPayments}
          style={styles.refreshButton}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Muat Ulang
        </button>
      </div>

      {error && <div style={styles.errorBox}>{error}</div>}
      {notice && <div style={styles.noticeBox}>{notice}</div>}

      <div style={styles.stats}>
        <StatCard
          title="Total Transaksi"
          value={totalPayments}
          icon={<Banknote size={24} />}
          color="#293b63"
        />

        <StatCard
          title="Siswa DP"
          value={totalDp}
          icon={<Clock size={24} />}
          color="#d97706"
        />

        <StatCard
          title="Siswa Lunas"
          value={totalLunas}
          icon={<CheckCircle size={24} />}
          color="#15803d"
        />

        <StatCard
          title="Total Pemasukan"
          value={formatRupiah(totalIncome)}
          icon={<CreditCard size={24} />}
          color="#e99560"
        />
      </div>

      <div style={styles.dpPanel}>
        <div style={styles.dpHeader}>
          <div style={styles.dpHeading}>
            <div style={styles.dpIcon}>
              <Wallet size={21} />
            </div>

            <div>
              <h2 style={styles.sectionTitle}>Daftar Siswa DP</h2>
              <p style={styles.sectionSubtitle}>
                Siswa yang masih memiliki sisa tagihan.
              </p>
            </div>
          </div>

          <span style={styles.dpCount}>{totalDp} Siswa</span>
        </div>

        {loading ? (
          <p style={styles.dpEmpty}>Memuat data siswa...</p>
        ) : dpStudents.length > 0 ? (
          <div style={styles.dpTableWrapper}>
            <table style={styles.dpTable}>
              <thead>
                <tr>
                  <th style={styles.th}>Nama Siswa</th>
                  <th style={styles.th}>Paket</th>
                  <th style={styles.th}>Harga Paket</th>
                  <th style={styles.th}>Sudah Dibayar</th>
                  <th style={styles.th}>Sisa Tagihan</th>
                </tr>
              </thead>

              <tbody>
                {dpStudents.map((student) => (
                  <tr key={student.registrationId}>
                    <td style={styles.td}>
                      <strong>{student.name}</strong>
                    </td>

                    <td style={styles.td}>{student.package}</td>

                    <td style={styles.td}>
                      {formatRupiah(student.packagePrice)}
                    </td>

                    <td style={styles.td}>
                      {formatRupiah(student.totalPaid)}
                    </td>

                    <td style={styles.remainingCell}>
                      {formatRupiah(student.remaining)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={styles.dpEmpty}>
            <Users size={22} />
            <span>Belum ada siswa dengan status DP.</span>
          </div>
        )}
      </div>

      <div style={styles.panel}>
        <div style={styles.panelHeader}>
          <div>
            <h2 style={styles.sectionTitle}>Riwayat Transaksi</h2>
            <p style={styles.sectionSubtitle}>
              Daftar pembayaran dan status verifikasi setiap transaksi.
            </p>
          </div>
        </div>

        <div style={styles.toolbar}>
          <div style={styles.searchBox}>
            <Search size={18} color="#64748b" />

            <input
              style={styles.searchInput}
              type="text"
              placeholder="Cari nama, paket, atau ID transaksi..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            style={styles.select}
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="Semua">Semua Status Verifikasi</option>
            <option value="pending">Menunggu Verifikasi</option>
            <option value="terverifikasi">Terverifikasi</option>
            <option value="ditolak">Ditolak</option>
          </select>
        </div>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                {[
                  "ID Transaksi",
                  "Peserta",
                  "Paket",
                  "Jumlah",
                  "Metode",
                  "Tanggal",
                  "Status Pembayaran",
                  "Status Verifikasi",
                  "Aksi",
                ].map((heading) => (
                  <th key={heading} style={styles.th}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td style={styles.empty} colSpan="9">
                    Memuat data pembayaran...
                  </td>
                </tr>
              ) : filteredPayments.length > 0 ? (
                filteredPayments.map((payment) => {
                  const registration = registrationStatusMap.get(
                    payment.registrationId
                  );

                  const billingStatus =
                    registration?.paymentStatus || "belum_bayar";

                  return (
                    <tr key={payment.id}>
                      <td style={styles.td}>
                        <strong>
                          TRX-{String(payment.id).padStart(4, "0")}
                        </strong>
                      </td>

                      <td style={styles.td}>
                        <strong>{payment.name}</strong>
                      </td>

                      <td style={styles.td}>{payment.package}</td>

                      <td style={styles.td}>
                        {formatRupiah(payment.amount)}
                      </td>

                      <td style={styles.td}>{payment.method}</td>

                      <td style={styles.td}>
                        {formatDate(payment.date)}
                      </td>

                      <td style={styles.td}>
                        <BillingBadge status={billingStatus} />
                      </td>

                      <td style={styles.td}>
                        <StatusBadge status={payment.status} />
                      </td>

                      <td style={styles.td}>
                        <div style={styles.actionGroup}>
                          <button
                            type="button"
                            title="Lihat detail"
                            onClick={() =>
                              setSelectedPaymentId(payment.id)
                            }
                            style={styles.detailButton}
                          >
                            <Eye size={17} />
                          </button>

                          <select
                            style={styles.actionSelect}
                            value={payment.status}
                            disabled={
                              payment.status !== "pending" || saving
                            }
                            onChange={(event) =>
                              requestStatusChange(
                                payment,
                                event.target.value
                              )
                            }
                          >
                            <option value="pending">Menunggu</option>
                            <option value="terverifikasi">
                              Verifikasi
                            </option>
                            <option value="ditolak">Tolak</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td style={styles.empty} colSpan="9">
                    <XCircle size={20} />
                    <span>Data pembayaran tidak ditemukan.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedPayment && (
        <div
          style={styles.overlay}
          onClick={() => setSelectedPaymentId(null)}
        >
          <div
            style={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>Detail Pembayaran</h2>
                <p style={styles.modalSubtitle}>
                  Informasi transaksi peserta kursus.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPaymentId(null)}
                style={styles.closeButton}
                aria-label="Tutup detail"
              >
                <X size={22} />
              </button>
            </div>

            <div style={styles.detailList}>
              <DetailItem
                label="ID Transaksi"
                value={`TRX-${String(selectedPayment.id).padStart(4, "0")}`}
              />

              <DetailItem
                label="Nama Peserta"
                value={selectedPayment.name}
              />

              <DetailItem
                label="Paket Kursus"
                value={selectedPayment.package}
              />

              <DetailItem
                label="Jumlah Pembayaran"
                value={formatRupiah(selectedPayment.amount)}
              />

              <DetailItem
                label="Metode Pembayaran"
                value={selectedPayment.method}
              />

              <DetailItem
                label="Tanggal Pembayaran"
                value={formatDate(selectedPayment.date)}
              />

              <DetailItem
                label="Harga Paket"
                value={formatRupiah(
                  selectedRegistration?.packagePrice ??
                    selectedPayment.packagePrice
                )}
              />

              <DetailItem
                label="Total Pembayaran Terverifikasi"
                value={formatRupiah(
                  selectedRegistration?.totalPaid ?? 0
                )}
              />

              <DetailItem
                label="Sisa Tagihan"
                value={formatRupiah(
                  selectedRegistration?.remaining ??
                    selectedPayment.packagePrice
                )}
              />

              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>
                  Status Pembayaran
                </span>

                <BillingBadge
                  status={
                    selectedRegistration?.paymentStatus || "belum_bayar"
                  }
                />
              </div>

              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>
                  Status Verifikasi Transaksi
                </span>

                <StatusBadge status={selectedPayment.status} />
              </div>

              <DetailItem
                label="Catatan"
                value={selectedPayment.notes}
              />
            </div>

            <div style={styles.modalFooter}>
              <button
                type="button"
                onClick={() => setSelectedPaymentId(null)}
                style={styles.closeModalButton}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingChange && (
        <div
          style={styles.overlay}
          onClick={() => !saving && setPendingChange(null)}
        >
          <div
            style={styles.confirmModal}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={styles.confirmIcon}>
              <Clock size={28} color="#d97706" />
            </div>

            <h2 style={styles.confirmTitle}>
              Konfirmasi Verifikasi
            </h2>

            <p style={styles.confirmText}>
              Yakin ingin mengubah status pembayaran{" "}
              <strong>{pendingChange.name}</strong> dari{" "}
              <strong>
                {statusLabels[pendingChange.oldStatus]}
              </strong>{" "}
              menjadi{" "}
              <strong>
                {statusLabels[pendingChange.newStatus]}
              </strong>
              ?
            </p>

            <p style={styles.confirmAmount}>
              Nominal: {formatRupiah(pendingChange.amount)}
            </p>

            <div style={styles.confirmActions}>
              <button
                type="button"
                onClick={() => setPendingChange(null)}
                style={styles.cancelButton}
                disabled={saving}
              >
                Batal
              </button>

              <button
                type="button"
                onClick={confirmStatusChange}
                style={styles.confirmButton}
                disabled={saving}
              >
                {saving ? "Menyimpan..." : "Ya, Konfirmasi"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  return (
    <div style={styles.statCard}>
      <div>
        <p style={styles.statTitle}>{title}</p>
        <h2 style={styles.statValue}>{value}</h2>
      </div>

      <div style={{ ...styles.statIcon, color }}>{icon}</div>
    </div>
  );
}

function StatusBadge({ status }) {
  const colors = {
    terverifikasi: {
      color: "#15803d",
      backgroundColor: "#dcfce7",
    },
    pending: {
      color: "#b45309",
      backgroundColor: "#fef3c7",
    },
    ditolak: {
      color: "#b91c1c",
      backgroundColor: "#fee2e2",
    },
  };

  return (
    <span style={{ ...styles.status, ...(colors[status] || {}) }}>
      {statusLabels[status] || status || "-"}
    </span>
  );
}

function BillingBadge({ status }) {
  const billingLabels = {
    dp: "DP",
    lunas: "Lunas",
    belum_bayar: "Belum Bayar",
  };

  const colors = {
    dp: {
      color: "#b45309",
      backgroundColor: "#fef3c7",
    },
    lunas: {
      color: "#15803d",
      backgroundColor: "#dcfce7",
    },
    belum_bayar: {
      color: "#64748b",
      backgroundColor: "#f1f5f9",
    },
  };

  return (
    <span style={{ ...styles.status, ...(colors[status] || {}) }}>
      {billingLabels[status] || status || "-"}
    </span>
  );
}

function DetailItem({ label, value }) {
  return (
    <div style={styles.detailItem}>
      <span style={styles.detailLabel}>{label}</span>
      <strong style={{ color: "#334155" }}>{value || "-"}</strong>
    </div>
  );
}

const styles = {
  container: {
    padding: "28px",
    backgroundColor: "#fffaf5",
    minHeight: "100vh",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
    marginBottom: "28px",
    flexWrap: "wrap",
  },
  title: {
    margin: 0,
    fontSize: "28px",
    color: "#293b63",
  },
  subtitle: {
    color: "#64748b",
    marginTop: "8px",
  },
  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 14px",
    border: "1px solid #e8c7ae",
    borderRadius: "8px",
    background: "white",
    color: "#52658f",
    cursor: "pointer",
  },
  errorBox: {
    padding: "12px 16px",
    marginBottom: "16px",
    borderRadius: "8px",
    color: "#b91c1c",
    background: "#fee2e2",
  },
  noticeBox: {
    padding: "12px 16px",
    marginBottom: "16px",
    borderRadius: "8px",
    color: "#166534",
    background: "#dcfce7",
  },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "18px",
    marginBottom: "25px",
  },
  statCard: {
    backgroundColor: "white",
    padding: "22px",
    borderRadius: "12px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 8px rgba(41,59,99,0.06)",
    border: "1px solid #f3e5d9",
  },
  statTitle: {
    color: "#64748b",
    fontSize: "13px",
    margin: 0,
  },
  statValue: {
    color: "#293b63",
    fontSize: "22px",
    marginBottom: 0,
  },
  statIcon: {
    backgroundColor: "#fff3e8",
    padding: "12px",
    borderRadius: "10px",
  },
  dpPanel: {
    backgroundColor: "white",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(41,59,99,0.06)",
    border: "1px solid #f3e5d9",
    marginBottom: "25px",
  },
  dpHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "18px",
  },
  dpHeading: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  dpIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    backgroundColor: "#fff3e8",
    color: "#e99560",
  },
  dpCount: {
    padding: "7px 12px",
    borderRadius: "20px",
    backgroundColor: "#fdf0c4",
    color: "#95621e",
    fontSize: "12px",
    fontWeight: "bold",
  },
  sectionTitle: {
    margin: 0,
    color: "#293b63",
    fontSize: "18px",
  },
  sectionSubtitle: {
    color: "#64748b",
    fontSize: "13px",
    margin: "6px 0 0",
  },
  dpTableWrapper: {
    overflowX: "auto",
  },
  dpTable: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "650px",
  },
  panel: {
    backgroundColor: "white",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(41,59,99,0.06)",
    border: "1px solid #f3e5d9",
  },
  panelHeader: {
    marginBottom: "18px",
  },
  toolbar: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    marginBottom: "20px",
    flexWrap: "wrap",
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    border: "1px solid #e8c7ae",
    borderRadius: "8px",
    padding: "0 12px",
    flex: 1,
    minWidth: "220px",
  },
  searchInput: {
    border: "none",
    outline: "none",
    padding: "12px 0",
    width: "100%",
  },
  select: {
    padding: "10px 12px",
    border: "1px solid #e8c7ae",
    borderRadius: "8px",
    backgroundColor: "white",
    color: "#52658f",
  },
  tableWrapper: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "1250px",
  },
  th: {
    textAlign: "left",
    padding: "14px",
    backgroundColor: "#fff3e8",
    color: "#52658f",
    fontSize: "13px",
    whiteSpace: "nowrap",
  },
  td: {
    padding: "15px 14px",
    borderBottom: "1px solid #f1e8e1",
    color: "#334155",
    fontSize: "13px",
  },
  remainingCell: {
    padding: "15px 14px",
    borderBottom: "1px solid #f1e8e1",
    color: "#b45309",
    fontSize: "13px",
    fontWeight: "bold",
    whiteSpace: "nowrap",
  },
  status: {
    display: "inline-block",
    padding: "6px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold",
    whiteSpace: "nowrap",
  },
  actionGroup: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  actionSelect: {
    padding: "7px",
    border: "1px solid #e8c7ae",
    borderRadius: "6px",
    backgroundColor: "white",
    color: "#52658f",
  },
  detailButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "8px",
    border: "1px solid #e8c7ae",
    borderRadius: "7px",
    backgroundColor: "white",
    color: "#52658f",
    cursor: "pointer",
  },
  empty: {
    padding: "30px",
    textAlign: "center",
    color: "#64748b",
  },
  dpEmpty: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    padding: "25px",
    color: "#64748b",
    fontSize: "14px",
  },
  overlay: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(15,23,42,0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    zIndex: 1000,
  },
  modal: {
    width: "100%",
    maxWidth: "480px",
    maxHeight: "90vh",
    overflowY: "auto",
    backgroundColor: "white",
    borderRadius: "14px",
    padding: "24px",
    boxShadow: "0 10px 35px rgba(0,0,0,0.2)",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "15px",
    paddingBottom: "18px",
    borderBottom: "1px solid #f1e8e1",
  },
  modalTitle: {
    margin: 0,
    color: "#293b63",
  },
  modalSubtitle: {
    color: "#64748b",
    marginBottom: 0,
  },
  closeButton: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    color: "#64748b",
    padding: "4px",
  },
  detailList: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
    padding: "22px 0",
  },
  detailItem: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },
  detailLabel: {
    color: "#64748b",
    fontSize: "13px",
  },
  modalFooter: {
    display: "flex",
    justifyContent: "flex-end",
    borderTop: "1px solid #f1e8e1",
    paddingTop: "18px",
  },
  closeModalButton: {
    padding: "10px 20px",
    border: "none",
    borderRadius: "8px",
    backgroundColor: "#e99560",
    color: "white",
    cursor: "pointer",
  },
  confirmModal: {
    width: "100%",
    maxWidth: "420px",
    backgroundColor: "white",
    borderRadius: "14px",
    padding: "26px",
    boxShadow: "0 10px 35px rgba(0,0,0,0.2)",
    textAlign: "center",
  },
  confirmIcon: {
    width: "55px",
    height: "55px",
    borderRadius: "50%",
    backgroundColor: "#fdf0c4",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 16px",
  },
  confirmTitle: {
    color: "#293b63",
    fontSize: "20px",
  },
  confirmText: {
    color: "#64748b",
    lineHeight: 1.6,
    fontSize: "14px",
  },
  confirmAmount: {
    color: "#334155",
    fontWeight: 600,
    marginBottom: "22px",
  },
  confirmActions: {
    display: "flex",
    justifyContent: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  cancelButton: {
    padding: "10px 18px",
    border: "1px solid #e8c7ae",
    borderRadius: "8px",
    backgroundColor: "white",
    color: "#52658f",
    cursor: "pointer",
  },
  confirmButton: {
    padding: "10px 18px",
    border: "none",
    borderRadius: "8px",
    backgroundColor: "#e99560",
    color: "white",
    cursor: "pointer",
    fontWeight: 600,
  },
};

export default AdminPayments;