
import { useState } from "react";
import {
  CreditCard,
  Search,
  CheckCircle,
  Clock,
  XCircle,
  Banknote,
  Eye,
  X,
} from "lucide-react";

const initialPayments = [
  {
    id: 1,
    name: "Andi Saputra",
    package: "Paket Mobil",
    amount: 1500000,
    method: "Transfer Bank",
    date: "2026-11-20",
    status: "Menunggu",
  },
  {
    id: 2,
    name: "Siti Rahma",
    package: "Paket Motor",
    amount: 800000,
    method: "QRIS",
    date: "2026-11-21",
    status: "Lunas",
  },
  {
    id: 3,
    name: "Budi Santoso",
    package: "Paket Mobil",
    amount: 1500000,
    method: "Transfer Bank",
    date: "2026-11-22",
    status: "Ditolak",
  },
  {
    id: 4,
    name: "Dewi Lestari",
    package: "Paket Motor",
    amount: 800000,
    method: "Tunai",
    date: "2026-11-23",
    status: "Menunggu",
  },
];

function AdminPayments() {
  const [payments, setPayments] = useState(initialPayments);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");

  const [selectedPaymentId, setSelectedPaymentId] = useState(null);
  const [pendingChange, setPendingChange] = useState(null);

  const filteredPayments = payments.filter((payment) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      payment.name.toLowerCase().includes(keyword) ||
      payment.package.toLowerCase().includes(keyword) ||
      String(payment.id).includes(keyword);

    const matchesFilter =
      filter === "Semua" || payment.status === filter;

    return matchesSearch && matchesFilter;
  });

  const totalPayments = payments.length;

  const paidPayments = payments.filter(
    (payment) => payment.status === "Lunas"
  ).length;

  const pendingPayments = payments.filter(
    (payment) => payment.status === "Menunggu"
  ).length;

  const totalIncome = payments
    .filter((payment) => payment.status === "Lunas")
    .reduce((total, payment) => total + payment.amount, 0);

  const selectedPayment = payments.find(
    (payment) => payment.id === selectedPaymentId
  );

  const formatRupiah = (amount) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);

  const formatDate = (dateString) => {
    if (!dateString) return "-";

    const [year, month, day] = dateString.split("-");

    const monthNames = [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ];

    return `${Number(day)} ${monthNames[Number(month) - 1]} ${year}`;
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

  const confirmStatusChange = () => {
    if (!pendingChange) return;

    setPayments((currentPayments) =>
      currentPayments.map((payment) =>
        payment.id === pendingChange.id
          ? { ...payment, status: pendingChange.newStatus }
          : payment
      )
    );

    setPendingChange(null);
  };

  return (
    <div style={styles.container}>
      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Manajemen Pembayaran</h1>
          <p style={styles.subtitle}>
            Kelola dan pantau pembayaran peserta kursus.
          </p>
        </div>

        <CreditCard size={34} color="#2563eb" />
      </div>

      {/* STATISTIK */}
      <div style={styles.stats}>
        <StatCard
          title="Total Transaksi"
          value={totalPayments}
          icon={<Banknote size={24} />}
          color="#2563eb"
        />

        <StatCard
          title="Pembayaran Lunas"
          value={paidPayments}
          icon={<CheckCircle size={24} />}
          color="#15803d"
        />

        <StatCard
          title="Menunggu Konfirmasi"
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

      {/* TABEL PEMBAYARAN */}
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
            <option value="Menunggu">Menunggu</option>
            <option value="Lunas">Lunas</option>
            <option value="Ditolak">Ditolak</option>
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
                  "Status",
                  "Aksi",
                ].map((heading) => (
                  <th key={heading} style={styles.th}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filteredPayments.length > 0 ? (
                filteredPayments.map((payment) => (
                  <tr key={payment.id}>
                    <td style={styles.td}>
                      <strong>TRX-{String(payment.id).padStart(4, "0")}</strong>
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
                          onChange={(event) =>
                            requestStatusChange(
                              payment,
                              event.target.value
                            )
                          }
                        >
                          <option value="Menunggu">Menunggu</option>
                          <option value="Lunas">Lunas</option>
                          <option value="Ditolak">Ditolak</option>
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

      {/* MODAL DETAIL */}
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

              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Status Pembayaran</span>
                <StatusBadge status={selectedPayment.status} />
              </div>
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

      {/* MODAL KONFIRMASI STATUS */}
      {pendingChange && (
        <div
          style={styles.overlay}
          onClick={() => setPendingChange(null)}
        >
          <div
            style={styles.confirmModal}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={styles.confirmIcon}>
              <Clock size={28} color="#d97706" />
            </div>

            <h2 style={styles.confirmTitle}>
              Konfirmasi Perubahan Status
            </h2>

            <p style={styles.confirmText}>
              Apakah kamu yakin ingin mengubah status pembayaran{" "}
              <strong>{pendingChange.name}</strong> dari{" "}
              <strong>{pendingChange.oldStatus}</strong> menjadi{" "}
              <strong>{pendingChange.newStatus}</strong>?
            </p>

            <p style={styles.confirmAmount}>
              Nominal: {formatRupiah(pendingChange.amount)}
            </p>

            <div style={styles.confirmActions}>
              <button
                type="button"
                onClick={() => setPendingChange(null)}
                style={styles.cancelButton}
              >
                Batal
              </button>

              <button
                type="button"
                onClick={confirmStatusChange}
                style={styles.confirmButton}
              >
                Ya, Konfirmasi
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

      <div style={{ ...styles.statIcon, color }}>
        {icon}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const colors = {
    Lunas: {
      color: "#15803d",
      backgroundColor: "#dcfce7",
    },
    Menunggu: {
      color: "#b45309",
      backgroundColor: "#fef3c7",
    },
    Ditolak: {
      color: "#b91c1c",
      backgroundColor: "#fee2e2",
    },
  };

  return (
    <span
      style={{
        ...styles.status,
        ...(colors[status] || {}),
      }}
    >
      {status}
    </span>
  );
}

function DetailItem({ label, value }) {
  return (
    <div style={styles.detailItem}>
      <span style={styles.detailLabel}>{label}</span>
      <strong style={{ color: "#334155" }}>{value}</strong>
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
    marginBottom: "28px",
  },

  title: {
    margin: 0,
    fontSize: "28px",
    color: "#0f172a",
  },

  subtitle: {
    color: "#64748b",
    marginTop: "8px",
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

  statTitle: {
    color: "#64748b",
    fontSize: "13px",
    margin: 0,
  },

  statValue: {
    color: "#0f172a",
    fontSize: "22px",
    marginBottom: 0,
  },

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

  tableWrapper: {
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "1050px",
  },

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

  actionGroup: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },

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

  modalTitle: {
    margin: 0,
    color: "#0f172a",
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

  confirmTitle: {
    color: "#0f172a",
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
