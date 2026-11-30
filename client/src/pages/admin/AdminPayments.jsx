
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
} from "lucide-react";
import { apiRequest } from "../../services/api";

const normalizePayment = (item) => ({
  id: item.id,
  registrationId: item.registration_id,
  name: item.student_name || item.name || "Nama tidak tersedia",
  package: item.package_name || item.package || "-",
  amount: Number(item.amount || 0),
  method: item.payment_type || item.method || "-",
  date: item.payment_date || item.paid_at || item.created_at || null,
  status: String(item.verification_status || "pending").toLowerCase(),
  paymentStatus: item.payment_status || "-",
  notes: item.notes || "-",
  studentId: item.student_id,
});

const statusLabels = {
  pending: "Menunggu Verifikasi",
  terverifikasi: "Terverifikasi",
  ditolak: "Ditolak",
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

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        payment.name.toLowerCase().includes(keyword) ||
        payment.package.toLowerCase().includes(keyword) ||
        String(payment.id).includes(keyword);

      const matchesFilter =
        filter === "Semua" || payment.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [payments, search, filter]);

  const totalPayments = payments.length;

  const verifiedPayments = payments.filter(
    (payment) => payment.status === "terverifikasi"
  );

  const pendingPayments = payments.filter(
    (payment) => payment.status === "pending"
  ).length;

  const totalIncome = verifiedPayments.reduce(
    (total, payment) => total + payment.amount,
    0
  );

  const selectedPayment = payments.find(
    (payment) => payment.id === selectedPaymentId
  );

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
            Kelola dan verifikasi pembayaran peserta kursus.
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
          color="#2563eb"
        />
        <StatCard
          title="Terverifikasi"
          value={verifiedPayments.length}
          icon={<CheckCircle size={24} />}
          color="#15803d"
        />
        <StatCard
          title="Menunggu Verifikasi"
          value={pendingPayments}
          icon={<Clock size={24} />}
          color="#d97706"
        />
        <StatCard
          title="Total Pemasukan"
          value={formatRupiah(totalIncome)}
          icon={<CreditCard size={24} />}
          color="#7c3aed"
        />
      </div>

      <div style={styles.panel}>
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
            <option value="Semua">Semua Status</option>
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
                  <td style={styles.empty} colSpan="8">
                    Memuat data pembayaran...
                  </td>
                </tr>
              ) : filteredPayments.length > 0 ? (
                filteredPayments.map((payment) => (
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
                    <td style={styles.td}>{formatDate(payment.date)}</td>
                    <td style={styles.td}>
                      <StatusBadge status={payment.status} />
                    </td>
                    <td style={styles.td}>
                      <div style={styles.actionGroup}>
                        <button
                          type="button"
                          title="Lihat detail"
                          onClick={() => setSelectedPaymentId(payment.id)}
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
                            requestStatusChange(payment, event.target.value)
                          }
                        >
                          <option value="pending">Menunggu</option>
                          <option value="terverifikasi">Verifikasi</option>
                          <option value="ditolak">Tolak</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td style={styles.empty} colSpan="8">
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
                  Informasi transaksi peserta kursus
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
              <DetailItem label="Nama Peserta" value={selectedPayment.name} />
              <DetailItem label="Paket Kursus" value={selectedPayment.package} />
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
                label="Status Tagihan"
                value={selectedPayment.paymentStatus}
              />
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Status Verifikasi</span>
                <StatusBadge status={selectedPayment.status} />
              </div>
              <DetailItem label="Catatan" value={selectedPayment.notes} />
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
              <strong>{statusLabels[pendingChange.oldStatus]}</strong> menjadi{" "}
              <strong>{statusLabels[pendingChange.newStatus]}</strong>?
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
    backgroundColor: "#f8fafc",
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
  title: { margin: 0, fontSize: "28px", color: "#0f172a" },
  subtitle: { color: "#64748b", marginTop: "8px" },
  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 14px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "white",
    color: "#334155",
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
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },
  statTitle: { color: "#64748b", fontSize: "13px", margin: 0 },
  statValue: { color: "#0f172a", fontSize: "22px", marginBottom: 0 },
  statIcon: {
    backgroundColor: "#f1f5f9",
    padding: "12px",
    borderRadius: "10px",
  },
  panel: {
    backgroundColor: "white",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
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
    border: "1px solid #cbd5e1",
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
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    backgroundColor: "white",
  },
  tableWrapper: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse", minWidth: "1100px" },
  th: {
    textAlign: "left",
    padding: "14px",
    backgroundColor: "#f1f5f9",
    color: "#475569",
    fontSize: "13px",
  },
  td: {
    padding: "15px 14px",
    borderBottom: "1px solid #e2e8f0",
    color: "#334155",
    fontSize: "13px",
  },
  status: {
    display: "inline-block",
    padding: "6px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold",
  },
  actionGroup: { display: "flex", alignItems: "center", gap: "8px" },
  actionSelect: {
    padding: "7px",
    border: "1px solid #cbd5e1",
    borderRadius: "6px",
    backgroundColor: "white",
  },
  detailButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "8px",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
    backgroundColor: "white",
    color: "#475569",
    cursor: "pointer",
  },
  empty: {
    padding: "30px",
    textAlign: "center",
    color: "#64748b",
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
    borderBottom: "1px solid #e2e8f0",
  },
  modalTitle: { margin: 0, color: "#0f172a" },
  modalSubtitle: { color: "#64748b", marginBottom: 0 },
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
  detailItem: { display: "flex", flexDirection: "column", gap: "7px" },
  detailLabel: { color: "#64748b", fontSize: "13px" },
  modalFooter: {
    display: "flex",
    justifyContent: "flex-end",
    borderTop: "1px solid #e2e8f0",
    paddingTop: "18px",
  },
  closeModalButton: {
    padding: "10px 20px",
    border: "none",
    borderRadius: "8px",
    backgroundColor: "#2563eb",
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
    backgroundColor: "#fef3c7",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 16px",
  },
  confirmTitle: { color: "#0f172a", fontSize: "20px" },
  confirmText: { color: "#64748b", lineHeight: 1.6, fontSize: "14px" },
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
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    backgroundColor: "white",
    color: "#475569",
    cursor: "pointer",
  },
  confirmButton: {
    padding: "10px 18px",
    border: "none",
    borderRadius: "8px",
    backgroundColor: "#2563eb",
    color: "white",
    cursor: "pointer",
    fontWeight: 600,
  },
};

export default AdminPayments;