
import { useState } from "react";
import {
  CreditCard,
  Search,
  CheckCircle,
  Clock,
  XCircle,
  Banknote,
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

  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      payment.name.toLowerCase().includes(search.toLowerCase()) ||
      payment.package.toLowerCase().includes(search.toLowerCase());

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

  const updateStatus = (id, newStatus) => {
    setPayments((currentPayments) =>
      currentPayments.map((payment) =>
        payment.id === id
          ? { ...payment, status: newStatus }
          : payment
      )
    );
  };

  const formatRupiah = (amount) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);

  const getStatusColor = (status) => {
    if (status === "Lunas") return "#15803d";
    if (status === "Menunggu") return "#b45309";
    return "#b91c1c";
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Manajemen Pembayaran</h1>
          <p style={styles.subtitle}>
            Kelola dan pantau pembayaran peserta kursus.
          </p>
        </div>
        <CreditCard size={34} color="#2563eb" />
      </div>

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

      <div style={styles.panel}>
        <div style={styles.toolbar}>
          <div style={styles.searchBox}>
            <Search size={18} color="#64748b" />
            <input
              style={styles.searchInput}
              type="text"
              placeholder="Cari nama peserta atau paket..."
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
                <th style={styles.th}>Peserta</th>
                <th style={styles.th}>Paket</th>
                <th style={styles.th}>Jumlah</th>
                <th style={styles.th}>Metode</th>
                <th style={styles.th}>Tanggal</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filteredPayments.length > 0 ? (
                filteredPayments.map((payment) => (
                  <tr key={payment.id}>
                    <td style={styles.td}>
                      <strong>{payment.name}</strong>
                    </td>
                    <td style={styles.td}>{payment.package}</td>
                    <td style={styles.td}>
                      {formatRupiah(payment.amount)}
                    </td>
                    <td style={styles.td}>{payment.method}</td>
                    <td style={styles.td}>{payment.date}</td>
                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.status,
                          color: getStatusColor(payment.status),
                          backgroundColor:
                            payment.status === "Lunas"
                              ? "#dcfce7"
                              : payment.status === "Menunggu"
                                ? "#fef3c7"
                                : "#fee2e2",
                        }}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <select
                        style={styles.actionSelect}
                        value={payment.status}
                        onChange={(event) =>
                          updateStatus(payment.id, event.target.value)
                        }
                      >
                        <option value="Menunggu">Menunggu</option>
                        <option value="Lunas">Lunas</option>
                        <option value="Ditolak">Ditolak</option>
                      </select>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td style={styles.empty} colSpan="7">
                    <XCircle size={20} />
                    <span>Data pembayaran tidak ditemukan.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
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
  title: { margin: 0, fontSize: "28px", color: "#0f172a" },
  subtitle: { color: "#64748b", marginTop: "8px" },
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
  statIcon: { backgroundColor: "#f1f5f9", padding: "12px", borderRadius: "10px" },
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
  table: { width: "100%", borderCollapse: "collapse", minWidth: "850px" },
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
    padding: "6px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold",
  },
  actionSelect: {
    padding: "7px",
    border: "1px solid #cbd5e1",
    borderRadius: "6px",
    backgroundColor: "white",
  },
  empty: {
    padding: "30px",
    textAlign: "center",
    color: "#64748b",
  },
};

export default AdminPayments;
