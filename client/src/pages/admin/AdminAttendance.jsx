
import { useState } from "react";
import {
  ClipboardCheck,
  Users,
  UserCheck,
  UserX,
  Clock,
  Search,
  Eye,
  X,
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
  const [dateFilter, setDateFilter] = useState("");
  const [selectedAttendanceId, setSelectedAttendanceId] = useState(null);
  const [pendingChange, setPendingChange] = useState(null);

  const filteredAttendance = attendance.filter((item) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      item.name.toLowerCase().includes(keyword) ||
      item.package.toLowerCase().includes(keyword) ||
      String(item.id).includes(keyword);

    const matchesFilter =
      filter === "Semua" || item.status === filter;

    const matchesDate =
      !dateFilter || item.date === dateFilter;

    return matchesSearch && matchesFilter && matchesDate;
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

  const selectedAttendance = attendance.find(
    (item) => item.id === selectedAttendanceId
  );

  const formatDate = (date) => {
    if (!date) return "-";

    const [year, month, day] = date.split("-");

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

  const requestStatusChange = (item, newStatus) => {
    if (item.status === newStatus) return;

    setPendingChange({
      id: item.id,
      name: item.name,
      oldStatus: item.status,
      newStatus,
      date: item.date,
      time: item.time,
    });
  };

  const confirmStatusChange = () => {
    if (!pendingChange) return;

    setAttendance((currentAttendance) =>
      currentAttendance.map((item) =>
        item.id === pendingChange.id
          ? { ...item, status: pendingChange.newStatus }
          : item
      )
    );

    setPendingChange(null);
  };

  return (
    <div style={styles.container}>
      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Manajemen Kehadiran</h1>
          <p style={styles.subtitle}>
            Pantau dan kelola kehadiran peserta kursus.
          </p>
        </div>

        <ClipboardCheck size={34} color="#2563eb" />
      </div>

      {/* STATISTIK */}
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

      {/* TABEL KEHADIRAN */}
      <div style={styles.panel}>
        <div style={styles.toolbar}>
          <div style={styles.searchBox}>
            <Search size={18} color="#64748b" />

            <input
              type="text"
              placeholder="Cari nama, paket, atau ID..."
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

          <input
            type="date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
            style={styles.dateInput}
            aria-label="Filter tanggal kehadiran"
          />

          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter("")}
              style={styles.resetButton}
            >
              Reset Tanggal
            </button>
          )}
        </div>

        <div style={styles.resultInfo}>
          Menampilkan {filteredAttendance.length} dari {attendance.length} data
        </div>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>ID</th>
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
                      <strong>#{item.id}</strong>
                    </td>

                    <td style={styles.td}>
                      <strong>{item.name}</strong>
                    </td>

                    <td style={styles.td}>{item.package}</td>

                    <td style={styles.td}>{formatDate(item.date)}</td>

                    <td style={styles.td}>{item.time}</td>

                    <td style={styles.td}>
                      <StatusBadge status={item.status} />
                    </td>

                    <td style={styles.td}>
                      <div style={styles.actionGroup}>
                        <button
                          type="button"
                          title="Lihat detail"
                          aria-label={`Lihat detail ${item.name}`}
                          onClick={() =>
                            setSelectedAttendanceId(item.id)
                          }
                          style={styles.detailButton}
                        >
                          <Eye size={17} />
                        </button>

                        <select
                          value={item.status}
                          onChange={(event) =>
                            requestStatusChange(
                              item,
                              event.target.value
                            )
                          }
                          style={styles.actionSelect}
                          aria-label={`Ubah status ${item.name}`}
                        >
                          <option value="Hadir">Hadir</option>
                          <option value="Tidak Hadir">
                            Tidak Hadir
                          </option>
                          <option value="Izin">Izin</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td style={styles.empty} colSpan="7">
                    Data kehadiran tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL DETAIL */}
      {selectedAttendance && (
        <div
          style={styles.overlay}
          onClick={() => setSelectedAttendanceId(null)}
        >
          <div
            style={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>Detail Kehadiran</h2>
                <p style={styles.modalSubtitle}>
                  Informasi kehadiran peserta kursus
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAttendanceId(null)}
                style={styles.closeButton}
                aria-label="Tutup detail"
              >
                <X size={22} />
              </button>
            </div>

            <div style={styles.detailList}>
              <DetailItem
                label="ID Kehadiran"
                value={`#${selectedAttendance.id}`}
              />

              <DetailItem
                label="Nama Peserta"
                value={selectedAttendance.name}
              />

              <DetailItem
                label="Paket Kursus"
                value={selectedAttendance.package}
              />

              <DetailItem
                label="Tanggal"
                value={formatDate(selectedAttendance.date)}
              />

              <DetailItem
                label="Jam Kursus"
                value={selectedAttendance.time}
              />

              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>
                  Status Kehadiran
                </span>

                <StatusBadge status={selectedAttendance.status} />
              </div>
            </div>

            <div style={styles.modalFooter}>
              <button
                type="button"
                onClick={() => setSelectedAttendanceId(null)}
                style={styles.closeModalButton}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI */}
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
              Apakah kamu yakin ingin mengubah status kehadiran{" "}
              <strong>{pendingChange.name}</strong> dari{" "}
              <strong>{pendingChange.oldStatus}</strong> menjadi{" "}
              <strong>{pendingChange.newStatus}</strong>?
            </p>

            <p style={styles.confirmInfo}>
              {formatDate(pendingChange.date)} · {pendingChange.time}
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
    Hadir: {
      color: "#15803d",
      backgroundColor: "#dcfce7",
    },
    Izin: {
      color: "#b45309",
      backgroundColor: "#fef3c7",
    },
    "Tidak Hadir": {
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
    alignItems: "center",
    gap: "12px",
    marginBottom: "16px",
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

  dateInput: {
    padding: "10px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    backgroundColor: "white",
    color: "#334155",
  },

  resetButton: {
    padding: "10px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    backgroundColor: "white",
    color: "#475569",
    cursor: "pointer",
  },

  resultInfo: {
    color: "#64748b",
    fontSize: "13px",
    marginBottom: "14px",
  },

  tableWrapper: {
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "1000px",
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

  confirmInfo: {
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

export default AdminAttendance;
