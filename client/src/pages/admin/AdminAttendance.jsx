import { useEffect, useMemo, useState } from "react";
import {
  ClipboardCheck,
  Users,
  UserCheck,
  UserX,
  Search,
  Eye,
  X,
  Plus,
  RefreshCw,
} from "lucide-react";
import { apiRequest } from "../../services/api";

const STATUS_LABELS = {
  hadir: "Hadir",
  izin: "Izin",
  sakit: "Sakit",
  alpha: "Tidak Hadir",
};

const emptyForm = {
  schedule_id: "",
  registration_id: "",
  status: "hadir",
  notes: "",
};

function AdminAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [registrations, setRegistrations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");
  const [dateFilter, setDateFilter] = useState("");

  const [selectedAttendanceId, setSelectedAttendanceId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const getArray = (result) => {
    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result?.data?.data)) return result.data.data;
    return [];
  };

  const normalizeAttendance = (item) => {
    const status = String(item.status || "alpha").toLowerCase();

    return {
      id: item.id,
      scheduleId: item.schedule_id,
      studentId: item.student_id,
      name:
        item.student_name ||
        item.name ||
        item.nama_siswa ||
        "Peserta",
      package:
        item.package_name ||
        item.package ||
        item.paket ||
        "-",
      date:
        item.schedule_date ||
        item.date ||
        item.attendance_date ||
        "",
      time:
        item.start_time ||
        item.time ||
        "",
      status,
      notes: item.notes || "",
      scheduleTitle: item.schedule_title || item.title || "",
    };
  };

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        attendanceResult,
        schedulesResult,
        registrationsResult,
      ] = await Promise.all([
        apiRequest("/attendance"),
        apiRequest("/schedules"),
        apiRequest("/registrations?status=diterima&limit=100"),
      ]);

      setAttendance(
        getArray(attendanceResult).map(normalizeAttendance)
      );
      setSchedules(getArray(schedulesResult));
      setRegistrations(getArray(registrationsResult));
    } catch (err) {
      setError(err.message || "Gagal mengambil data kehadiran.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const availableSchedules = useMemo(() => {
    if (!form.registration_id) return [];

    return schedules.filter(
      (schedule) =>
        String(schedule.registration_id) ===
        String(form.registration_id)
    );
  }, [schedules, form.registration_id]);

  const selectedRegistration = registrations.find(
    (item) => String(item.id) === String(form.registration_id)
  );

  const filteredAttendance = attendance.filter((item) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      String(item.id).includes(keyword) ||
      item.name.toLowerCase().includes(keyword) ||
      item.package.toLowerCase().includes(keyword);

    const matchesFilter =
      filter === "Semua" || item.status === filter;

    const matchesDate =
      !dateFilter || item.date?.slice(0, 10) === dateFilter;

    return matchesSearch && matchesFilter && matchesDate;
  });

  const presentCount = attendance.filter(
    (item) => item.status === "hadir"
  ).length;

  const absentCount = attendance.filter(
    (item) => item.status === "alpha"
  ).length;

  const selectedAttendance = attendance.find(
    (item) => item.id === selectedAttendanceId
  );

  const formatDate = (date) => {
    if (!date) return "-";

    const value = String(date).slice(0, 10);
    const [year, month, day] = value.split("-");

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

    if (!year || !month || !day) return value;

    return `${Number(day)} ${monthNames[Number(month) - 1]} ${year}`;
  };

  const handleRegistrationChange = (value) => {
    setForm((current) => ({
      ...current,
      registration_id: value,
      schedule_id: "",
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!form.registration_id || !form.schedule_id) {
      setError("Pilih peserta dan jadwal terlebih dahulu.");
      return;
    }

    if (!selectedRegistration?.student_id) {
      setError(
        "ID siswa tidak ditemukan pada data pendaftaran. Periksa respons API registrations."
      );
      return;
    }

    try {
      setSaving(true);

      await apiRequest("/attendance", {
        method: "POST",
        body: JSON.stringify({
          schedule_id: Number(form.schedule_id),
          student_id: Number(selectedRegistration.student_id),
          status: form.status,
          notes: form.notes.trim(),
        }),
      });

      setNotice("Data kehadiran berhasil disimpan.");
      setForm(emptyForm);
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err.message || "Gagal menyimpan kehadiran.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Manajemen Kehadiran</h1>
          <p style={styles.subtitle}>
            Pantau dan catat kehadiran peserta kursus.
          </p>
        </div>

        <ClipboardCheck size={34} color="#e99560" />
      </div>

      {error && <div style={styles.error}>{error}</div>}
      {notice && <div style={styles.notice}>{notice}</div>}

      <div style={styles.stats}>
        <StatCard
          title="Total Data"
          value={attendance.length}
          icon={<Users size={24} />}
          color="#293b63"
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
      </div>

      <div style={styles.panel}>
        <div style={styles.toolbar}>
          <div style={styles.searchBox}>
            <Search size={18} color="#64748b" />
            <input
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
            <option value="hadir">Hadir</option>
            <option value="izin">Izin</option>
            <option value="sakit">Sakit</option>
            <option value="alpha">Tidak Hadir</option>
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
            style={styles.dateInput}
          />

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            style={styles.refreshButton}
          >
            <RefreshCw size={16} />
            Muat Ulang
          </button>

          <button
            type="button"
            onClick={() => {
              setError("");
              setNotice("");
              setForm(emptyForm);
              setShowForm(true);
            }}
            style={styles.addButton}
          >
            <Plus size={17} />
            Catat Kehadiran
          </button>
        </div>

        <p style={styles.resultInfo}>
          Menampilkan {filteredAttendance.length} dari {attendance.length} data
        </p>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>ID</th>
                <th style={styles.th}>Nama Peserta</th>
                <th style={styles.th}>Paket Kursus</th>
                <th style={styles.th}>Tanggal</th>
                <th style={styles.th}>Jam</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={styles.empty}>
                    Memuat data kehadiran...
                  </td>
                </tr>
              ) : filteredAttendance.length > 0 ? (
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
                    <td style={styles.td}>{item.time || "-"}</td>

                    <td style={styles.td}>
                      <StatusBadge status={item.status} />
                    </td>

                    <td style={styles.td}>
                      <button
                        type="button"
                        title="Lihat detail"
                        onClick={() =>
                          setSelectedAttendanceId(item.id)
                        }
                        style={styles.detailButton}
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={styles.empty}>
                    Data kehadiran tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div
          style={styles.overlay}
          onClick={() => !saving && setShowForm(false)}
        >
          <div
            style={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>Catat Kehadiran</h2>
                <p style={styles.modalSubtitle}>
                  Masukkan data kehadiran peserta kursus.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                style={styles.closeButton}
                disabled={saving}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Peserta</label>

                <select
                  required
                  value={form.registration_id}
                  onChange={(event) =>
                    handleRegistrationChange(event.target.value)
                  }
                  style={styles.formInput}
                >
                  <option value="">Pilih peserta</option>

                  {registrations.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.student_name ||
                        `Peserta #${item.student_id}`}{" "}
                      — {item.package_name || "Paket"}
                    </option>
                  ))}
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Jadwal Kursus</label>

                <select
                  required
                  value={form.schedule_id}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      schedule_id: event.target.value,
                    }))
                  }
                  style={styles.formInput}
                  disabled={!form.registration_id}
                >
                  <option value="">Pilih jadwal</option>

                  {availableSchedules.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title || `Jadwal #${item.id}`} —{" "}
                      {formatDate(item.schedule_date)}
                    </option>
                  ))}
                </select>

                {form.registration_id &&
                  availableSchedules.length === 0 && (
                    <small style={styles.helpText}>
                      Belum ada jadwal untuk pendaftaran ini.
                    </small>
                  )}
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Status Kehadiran</label>

                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      status: event.target.value,
                    }))
                  }
                  style={styles.formInput}
                >
                  <option value="hadir">Hadir</option>
                  <option value="izin">Izin</option>
                  <option value="sakit">Sakit</option>
                  <option value="alpha">Tidak Hadir</option>
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Catatan (opsional)</label>

                <textarea
                  value={form.notes}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      notes: event.target.value,
                    }))
                  }
                  rows="3"
                  style={styles.formInput}
                  placeholder="Tambahkan catatan jika diperlukan..."
                />
              </div>

              <div style={styles.formActions}>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  style={styles.cancelButton}
                  disabled={saving}
                >
                  Batal
                </button>

                <button
                  type="submit"
                  style={styles.addButton}
                  disabled={saving}
                >
                  {saving ? "Menyimpan..." : "Simpan Kehadiran"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                  Informasi pencatatan kehadiran peserta.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAttendanceId(null)}
                style={styles.closeButton}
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
                value={selectedAttendance.time || "-"}
              />

              <DetailItem
                label="ID Jadwal"
                value={selectedAttendance.scheduleId ?? "-"}
              />

              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>
                  Status Kehadiran
                </span>
                <StatusBadge status={selectedAttendance.status} />
              </div>

              <DetailItem
                label="Catatan"
                value={selectedAttendance.notes || "-"}
              />
            </div>

            <div style={styles.formActions}>
              <button
                type="button"
                onClick={() => setSelectedAttendanceId(null)}
                style={styles.addButton}
              >
                Tutup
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
    hadir: {
      color: "#15803d",
      backgroundColor: "#dcfce7",
    },
    izin: {
      color: "#b45309",
      backgroundColor: "#fef3c7",
    },
    sakit: {
      color: "#7c3aed",
      backgroundColor: "#ede9fe",
    },
    alpha: {
      color: "#b91c1c",
      backgroundColor: "#fee2e2",
    },
  };

  return (
    <span style={{ ...styles.status, ...(colors[status] || {}) }}>
      {STATUS_LABELS[status] || status}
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
    padding: 28,
    backgroundColor: "#fffaf5",
    minHeight: "100vh",
    fontFamily: "Arial, sans-serif",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 28,
  },

  title: {
    margin: 0,
    fontSize: 28,
    color: "#293b63",
  },

  subtitle: {
    color: "#64748b",
    marginTop: 8,
  },

  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 18,
    marginBottom: 25,
  },

  statCard: {
    backgroundColor: "white",
    padding: 22,
    borderRadius: 12,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    border: "1px solid #f3e6dc",
  },

  statTitle: {
    color: "#64748b",
    fontSize: 13,
    margin: 0,
  },

  statValue: {
    color: "#293b63",
    fontSize: 22,
    marginBottom: 0,
  },

  statIcon: {
    backgroundColor: "#fdf0c4",
    padding: 12,
    borderRadius: 10,
  },

  panel: {
    backgroundColor: "white",
    padding: 22,
    borderRadius: 12,
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    border: "1px solid #f3e6dc",
  },

  toolbar: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
    flexWrap: "wrap",
  },

  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    border: "1px solid #e5d5c9",
    borderRadius: 8,
    padding: "0 12px",
    flex: 1,
    minWidth: 220,
  },

  searchInput: {
    border: "none",
    outline: "none",
    padding: "12px 0",
    width: "100%",
  },

  select: {
    padding: "10px 12px",
    border: "1px solid #e5d5c9",
    borderRadius: 8,
    backgroundColor: "white",
  },

  dateInput: {
    padding: "10px 12px",
    border: "1px solid #e5d5c9",
    borderRadius: 8,
    backgroundColor: "white",
  },

  resultInfo: {
    color: "#64748b",
    fontSize: 13,
    marginBottom: 14,
  },

  tableWrapper: {
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: 900,
  },

  th: {
    textAlign: "left",
    padding: 14,
    backgroundColor: "#fdf0c4",
    color: "#293b63",
    fontSize: 13,
  },

  td: {
    padding: "15px 14px",
    borderBottom: "1px solid #f1e5dc",
    color: "#334155",
    fontSize: 13,
  },

  status: {
    display: "inline-block",
    padding: "6px 10px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: "bold",
  },

  detailButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    border: "1px solid #e5d5c9",
    borderRadius: 7,
    backgroundColor: "white",
    color: "#293b63",
    cursor: "pointer",
  },

  empty: {
    padding: 30,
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
    padding: 20,
    zIndex: 1000,
  },

  modal: {
    width: "100%",
    maxWidth: 480,
    maxHeight: "90vh",
    overflowY: "auto",
    backgroundColor: "white",
    borderRadius: 14,
    padding: 24,
    boxShadow: "0 10px 35px rgba(0,0,0,0.2)",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 15,
    paddingBottom: 18,
    borderBottom: "1px solid #e2e8f0",
    marginBottom: 20,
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
    padding: 4,
  },

  detailList: {
    display: "flex",
    flexDirection: "column",
    gap: 18,
    padding: "5px 0 22px",
  },

  detailItem: {
    display: "flex",
    flexDirection: "column",
    gap: 7,
  },

  detailLabel: {
    color: "#64748b",
    fontSize: 13,
  },

  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    marginBottom: 17,
  },

  label: {
    color: "#334155",
    fontSize: 13,
    fontWeight: 600,
  },

  formInput: {
    width: "100%",
    boxSizing: "border-box",
    padding: 11,
    border: "1px solid #e5d5c9",
    borderRadius: 8,
    font: "inherit",
    backgroundColor: "white",
  },

  helpText: {
    color: "#b45309",
  },

  formActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 22,
    flexWrap: "wrap",
  },

  addButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    padding: "10px 16px",
    border: "none",
    borderRadius: 8,
    backgroundColor: "#e99560",
    color: "white",
    cursor: "pointer",
    fontWeight: 600,
  },

  refreshButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    padding: "10px 12px",
    border: "1px solid #e5d5c9",
    borderRadius: 8,
    backgroundColor: "white",
    color: "#293b63",
    cursor: "pointer",
  },

  cancelButton: {
    padding: "10px 18px",
    border: "1px solid #e5d5c9",
    borderRadius: 8,
    backgroundColor: "white",
    color: "#475569",
    cursor: "pointer",
  },

  error: {
    padding: 13,
    marginBottom: 16,
    borderRadius: 8,
    backgroundColor: "#fee2e2",
    color: "#b91c1c",
  },

  notice: {
    padding: 13,
    marginBottom: 16,
    borderRadius: 8,
    backgroundColor: "#dcfce7",
    color: "#15803d",
  },
};

export default AdminAttendance;