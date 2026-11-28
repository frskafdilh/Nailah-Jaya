
import { useState } from "react";
import {
  ClipboardCheck,
  Users,
  UserCheck,
  UserX,
  Clock,
  Search,
} from "lucide-react";

const initialAttendance = [
  {
    id: 1,
    name: "Andi Saputra",
    package: "Paket Mobil",
    date: "2026-11-25",
    time: "09:00",
    status: "Hadir",
  },
  {
    id: 2,
    name: "Siti Rahma",
    package: "Paket Motor",
    date: "2026-11-25",
    time: "10:00",
    status: "Izin",
  },
  {
    id: 3,
    name: "Budi Santoso",
    package: "Paket Mobil",
    date: "2026-11-25",
    time: "13:00",
    status: "Tidak Hadir",
  },
  {
    id: 4,
    name: "Dewi Lestari",
    package: "Paket Motor",
    date: "2026-11-25",
    time: "14:00",
    status: "Hadir",
  },
];

function AdminAttendance() {
  const [attendance, setAttendance] = useState(initialAttendance);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");

  const filteredAttendance = attendance.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.package.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "Semua" || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  const totalParticipants = attendance.length;
  const presentCount = attendance.filter(
    (item) => item.status === "Hadir"
  ).length;
  const absentCount = attendance.filter(
    (item) => item.status === "Tidak Hadir"
  ).length;
  const permissionCount = attendance.filter(
    (item) => item.status === "Izin"
  ).length;

  const updateStatus = (id, newStatus) => {
    setAttendance((currentAttendance) =>
      currentAttendance.map((item) =>
        item.id === id
          ? { ...item, status: newStatus }
          : item
      )
    );
  };

  const getStatusColor = (status) => {
    if (status === "Hadir") return "#15803d";
    if (status === "Izin") return "#b45309";
    return "#b91c1c";
  };

  const formatDate = (date) =>
    new Date(date + "T00:00:00").toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Manajemen Kehadiran</h1>
          <p style={styles.subtitle}>
            Pantau dan kelola kehadiran peserta kursus.
          </p>
        </div>
        <ClipboardCheck size={34} color="#2563eb" />
      </div>

      <div style={styles.stats}>
        <StatCard
          title="Total Peserta"
          value={totalParticipants}
          icon={<Users size={24} />}
          color="#2563eb"
        />
        <StatCard
          title="Hadir"
          value={presentCount}
          icon={<UserCheck size={24} />}
          color="#15803d"
        />
        <StatCard
          title="Tidak Hadir"
          value={absentCount}
          icon={<UserX size={24} />}
          color="#dc2626"
        />
        <StatCard
          title="Izin"
          value={permissionCount}
          icon={<Clock size={24} />}
          color="#d97706"
        />
      </div>

      <div style={styles.panel}>
        <div style={styles.toolbar}>
          <div style={styles.searchBox}>
            <Search size={18} color="#64748b" />
            <input
              type="text"
              placeholder="Cari nama peserta atau paket..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              style={styles.searchInput}
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            style={styles.select}
          >
            <option value="Semua">Semua Status</option>
            <option value="Hadir">Hadir</option>
            <option value="Tidak Hadir">Tidak Hadir</option>
            <option value="Izin">Izin</option>
          </select>
        </div>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Nama Peserta</th>
                <th style={styles.th}>Paket Kursus</th>
                <th style={styles.th}>Tanggal</th>
                <th style={styles.th}>Jam</th>
                <th style={styles.th}>Status Kehadiran</th>
                <th style={styles.th}>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filteredAttendance.length > 0 ? (
                filteredAttendance.map((item) => (
                  <tr key={item.id}>
                    <td style={styles.td}>
                      <strong>{item.name}</strong>
                    </td>
                    <td style={styles.td}>{item.package}</td>
                    <td style={styles.td}>{formatDate(item.date)}</td>
                    <td style={styles.td}>{item.time}</td>
                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.status,
                          color: getStatusColor(item.status),
                          backgroundColor:
                            item.status === "Hadir"
                              ? "#dcfce7"
                              : item.status === "Izin"
                                ? "#fef3c7"
                                : "#fee2e2",
                        }}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <select
                        value={item.status}
                        onChange={(event) =>
                          updateStatus(item.id, event.target.value)
                        }
                        style={styles.actionSelect}
                      >
                        <option value="Hadir">Hadir</option>
                        <option value="Tidak Hadir">Tidak Hadir</option>
                        <option value="Izin">Izin</option>
                      </select>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td style={styles.empty} colSpan="6">
                    Data kehadiran tidak ditemukan.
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
    minWidth: "800px",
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

export default AdminAttendance;
