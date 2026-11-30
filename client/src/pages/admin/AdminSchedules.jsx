
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays, Clock, Users, Plus, Search, Eye, X,
  Pencil, Trash2, RefreshCw,
} from "lucide-react";
import { apiRequest } from "../../services/api";

const initialForm = {
  title: "",
  registration_id: "",
  instructor_id: "",
  schedule_date: "",
  start_time: "",
  end_time: "",
  notes: "",
};

function getTodayDate() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}

function normalizeSchedule(item) {
  return {
    ...item,
    status: item.status || "terjadwal",
    schedule_date: String(item.schedule_date || "").slice(0, 10),
    start_time: String(item.start_time || "").slice(0, 5),
    end_time: String(item.end_time || "").slice(0, 5),
  };
}

function AdminSchedules() {
  const [schedules, setSchedules] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("semua");
  const [showForm, setShowForm] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [scheduleResult, registrationResult] = await Promise.all([
        apiRequest("/schedules"),
        apiRequest("/registrations?status=diterima&limit=100"),
      ]);

      const scheduleRows = Array.isArray(scheduleResult.data)
        ? scheduleResult.data
        : scheduleResult.data?.rows || [];

      const registrationRows = Array.isArray(registrationResult.data)
        ? registrationResult.data
        : registrationResult.data?.rows || [];

      setSchedules(scheduleRows.map(normalizeSchedule));
      setRegistrations(registrationRows);
    } catch (err) {
      setError(err.message || "Gagal mengambil data jadwal.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredSchedules = useMemo(() => {
    const keyword = search.toLowerCase();

    return schedules.filter((item) => {
      const matchesSearch = [
        item.student_name,
        item.instructor_name,
        item.package_name,
        item.branch_name,
        item.title,
      ].some((value) => String(value || "").toLowerCase().includes(keyword));

      const matchesFilter =
        filter === "semua" || item.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [schedules, search, filter]);

  const planned = schedules.filter((item) => item.status === "terjadwal").length;
  const completed = schedules.filter((item) => item.status === "selesai").length;

  const selectedRegistration = registrations.find(
    (item) => String(item.id) === String(form.registration_id)
  );

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setNotice("");
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title || "",
      registration_id: String(item.registration_id || ""),
      instructor_id: String(item.instructor_id || ""),
      schedule_date: item.schedule_date || "",
      start_time: item.start_time || "",
      end_time: item.end_time || "",
      notes: item.notes || "",
    });
    setSelectedSchedule(null);
    setError("");
    setNotice("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!editingId && !selectedRegistration) {
      setError("Pilih pendaftaran siswa yang sudah diterima.");
      return;
    }

    if (form.schedule_date < getTodayDate() && !editingId) {
      setError("Tanggal jadwal tidak boleh sebelum hari ini.");
      return;
    }

    if (form.end_time <= form.start_time) {
      setError("Jam selesai harus lebih besar dari jam mulai.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      instructor_id: Number(form.instructor_id),
      schedule_date: form.schedule_date,
      start_time: form.start_time,
      end_time: form.end_time,
      notes: form.notes.trim(),
    };

    if (!editingId) {
      payload.registration_id = Number(form.registration_id);
      payload.branch_id = Number(selectedRegistration.branch_id);
    }

    setSaving(true);

    try {
      if (editingId) {
        await apiRequest(`/schedules/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setNotice("Jadwal berhasil diperbarui.");
      } else {
        await apiRequest("/schedules", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice("Jadwal berhasil ditambahkan.");
      }

      closeForm();
      await loadData();
    } catch (err) {
      setError(err.message || "Gagal menyimpan jadwal.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (item, status) => {
    const confirmed = window.confirm(
      `Ubah status jadwal menjadi "${status}"?`
    );
    if (!confirmed) return;

    try {
      await apiRequest(`/schedules/${item.id}`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      setNotice("Status jadwal berhasil diperbarui.");
      await loadData();

      if (selectedSchedule?.id === item.id) {
        setSelectedSchedule({ ...item, status });
      }
    } catch (err) {
      setError(err.message || "Gagal memperbarui status.");
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Hapus jadwal untuk ${item.student_name || "siswa ini"}? Tindakan ini tidak dapat dibatalkan.`
    );
    if (!confirmed) return;

    try {
      await apiRequest(`/schedules/${item.id}`, {
        method: "DELETE",
      });
      setSelectedSchedule(null);
      setNotice("Jadwal berhasil dihapus.");
      await loadData();
    } catch (err) {
      setError(err.message || "Gagal menghapus jadwal.");
    }
  };

  return (
    <div style={pageStyle}>
      <div style={pageHeaderStyle}>
        <div>
          <h1>Pengelolaan Jadwal Kursus</h1>
          <p>Atur jadwal latihan siswa dan instruktur NAILAH JAYA.</p>
        </div>

        <button type="button" onClick={loadData} style={secondaryButtonStyle}>
          <RefreshCw size={16} /> Muat Ulang
        </button>
      </div>

      <div style={statsGridStyle}>
        <StatCard title="Total Jadwal" value={schedules.length} icon={<CalendarDays />} />
        <StatCard title="Terjadwal" value={planned} icon={<Clock />} />
        <StatCard title="Selesai" value={completed} icon={<Users />} />
      </div>

      <div style={containerStyle}>
        <div style={toolbarHeaderStyle}>
          <h3>Daftar Jadwal</h3>
          <button type="button" onClick={showForm ? closeForm : openAddForm} style={addButtonStyle}>
            {showForm ? <X size={17} /> : <Plus size={17} />}
            {showForm ? "Tutup Form" : "Tambah Jadwal"}
          </button>
        </div>

        {notice && <div style={successStyle}>{notice}</div>}
        {error && !showForm && <div style={errorStyle}>{error}</div>}

        {showForm && (
          <form onSubmit={handleSubmit} style={formStyle}>
            <h3 style={{ gridColumn: "1 / -1", margin: "0 0 5px" }}>
              {editingId ? "Edit Jadwal" : "Tambah Jadwal Baru"}
            </h3>

            <input
              placeholder="Judul jadwal (minimal 3 karakter)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              style={inputStyle}
              required
              minLength={3}
            />

            {!editingId ? (
              <select
                value={form.registration_id}
                onChange={(e) => setForm({ ...form, registration_id: e.target.value })}
                style={inputStyle}
                required
              >
                <option value="">Pilih pendaftaran yang diterima</option>
                {registrations.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.student_name} — {item.package_name} — {item.branch_name}
                  </option>
                ))}
              </select>
            ) : (
              <div style={infoBoxStyle}>
                Pendaftaran: {selectedSchedule?.student_name || "Data jadwal"}
                <br />
                Paket: {selectedSchedule?.package_name || "-"}
              </div>
            )}

            {selectedRegistration && !editingId && (
              <div style={infoBoxStyle}>
                Siswa: {selectedRegistration.student_name}
                <br />
                Paket: {selectedRegistration.package_name}
                <br />
                Cabang: {selectedRegistration.branch_name}
                <br />
                ID Cabang: {selectedRegistration.branch_id}
              </div>
            )}

            <input
              type="number"
              min="1"
              placeholder="ID pengguna admin (instruktur)"
              value={form.instructor_id}
              onChange={(e) => setForm({ ...form, instructor_id: e.target.value })}
              style={inputStyle}
              required
            />

            <input
              type="date"
              min={getTodayDate()}
              value={form.schedule_date}
              onChange={(e) => setForm({ ...form, schedule_date: e.target.value })}
              style={inputStyle}
              required
            />

            <label style={fieldLabelStyle}>
              Jam Mulai
              <input
                type="time"
                value={form.start_time}
                onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                style={inputStyle}
                required
              />
            </label>

            <label style={fieldLabelStyle}>
              Jam Selesai
              <input
                type="time"
                value={form.end_time}
                onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                style={inputStyle}
                required
              />
            </label>

            <textarea
              placeholder="Catatan jadwal (opsional)"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              style={{ ...inputStyle, minHeight: 80, resize: "vertical" }}
            />

            {error && <div style={errorStyle}>{error}</div>}

            <div style={{ gridColumn: "1 / -1", display: "flex", gap: 10 }}>
              <button type="submit" disabled={saving} style={addButtonStyle}>
                {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Simpan Jadwal"}
              </button>
              <button type="button" onClick={closeForm} style={secondaryButtonStyle}>
                Batal
              </button>
            </div>
          </form>
        )}

        <div style={filterToolbarStyle}>
          <div style={searchWrapperStyle}>
            <Search size={18} color="#777" />
            <input
              placeholder="Cari siswa, instruktur, paket..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={searchInputStyle}
            />
          </div>

          <select value={filter} onChange={(e) => setFilter(e.target.value)} style={selectStyle}>
            <option value="semua">Semua Status</option>
            <option value="terjadwal">Terjadwal</option>
            <option value="selesai">Selesai</option>
            <option value="dibatalkan">Dibatalkan</option>
          </select>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={tableStyle}>
            <thead>
              <tr>
                {["Siswa", "Instruktur", "Tanggal", "Jam", "Paket", "Status", "Aksi"].map((heading) => (
                  <th key={heading} style={headerCellStyle}>{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" style={emptyCellStyle}>Memuat data jadwal...</td></tr>
              ) : filteredSchedules.map((item) => (
                <tr key={item.id}>
                  <td style={cellStyle}>
                    <button type="button" onClick={() => setSelectedSchedule(item)} style={nameButtonStyle}>
                      {item.student_name || "-"}
                    </button>
                  </td>
                  <td style={cellStyle}>{item.instructor_name || `ID ${item.instructor_id}`}</td>
                  <td style={cellStyle}>{formatDate(item.schedule_date)}</td>
                  <td style={cellStyle}>{item.start_time} - {item.end_time}</td>
                  <td style={cellStyle}>{item.package_name || "-"}</td>
                  <td style={cellStyle}><StatusBadge status={item.status} /></td>
                  <td style={cellStyle}>
                    <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
                      <button type="button" title="Detail" onClick={() => setSelectedSchedule(item)} style={detailButtonStyle}>
                        <Eye size={16} />
                      </button>
                      <button type="button" title="Edit" onClick={() => openEditForm(item)} style={detailButtonStyle}>
                        <Pencil size={16} />
                      </button>
                      <button type="button" title="Hapus" onClick={() => handleDelete(item)} style={deleteButtonStyle}>
                        <Trash2 size={16} />
                      </button>
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusChange(item, e.target.value)}
                        style={selectStyle}
                      >
                        <option value="terjadwal">Terjadwal</option>
                        <option value="selesai">Selesai</option>
                        <option value="dibatalkan">Dibatalkan</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}

              {!loading && filteredSchedules.length === 0 && (
                <tr><td colSpan="7" style={emptyCellStyle}>Jadwal tidak ditemukan.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedSchedule && (
        <div style={overlayStyle} onClick={() => setSelectedSchedule(null)}>
          <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <div>
                <h2 style={{ margin: 0 }}>Detail Jadwal</h2>
                <p style={{ color: "#777" }}>Informasi jadwal latihan siswa</p>
              </div>
              <button type="button" onClick={() => setSelectedSchedule(null)} style={closeButtonStyle}>
                <X size={22} />
              </button>
            </div>

            <div style={detailListStyle}>
              <DetailItem label="Judul" value={selectedSchedule.title || "-"} />
              <DetailItem label="Nama Siswa" value={selectedSchedule.student_name || "-"} />
              <DetailItem label="Instruktur" value={selectedSchedule.instructor_name || `ID ${selectedSchedule.instructor_id}`} />
              <DetailItem label="Paket" value={selectedSchedule.package_name || "-"} />
              <DetailItem label="Cabang" value={selectedSchedule.branch_name || "-"} />
              <DetailItem label="Tanggal" value={formatDate(selectedSchedule.schedule_date)} />
              <DetailItem label="Jam" value={`${selectedSchedule.start_time} - ${selectedSchedule.end_time}`} />
              <DetailItem label="Catatan" value={selectedSchedule.notes || "-"} />
              <div style={detailItemStyle}>
                <span style={detailLabelStyle}>Status</span>
                <StatusBadge status={selectedSchedule.status} />
              </div>
            </div>

            <div style={modalFooterStyle}>
              <button type="button" onClick={() => openEditForm(selectedSchedule)} style={addButtonStyle}>
                <Pencil size={15} /> Edit
              </button>
              <button type="button" onClick={() => setSelectedSchedule(null)} style={secondaryButtonStyle}>
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function formatDate(value) {
  if (!value) return "-";
  const [year, month, day] = value.slice(0, 10).split("-");
  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  return `${Number(day)} ${months[Number(month) - 1]} ${year}`;
}

function StatCard({ title, value, icon }) {
  return (
    <div style={statCardStyle}>
      <div style={{ color: "#d88c54", marginBottom: 10 }}>{icon}</div>
      <p style={{ margin: "0 0 8px", color: "#666" }}>{title}</p>
      <h2 style={{ margin: 0 }}>{value}</h2>
    </div>
  );
}

function StatusBadge({ status }) {
  const labels = {
    terjadwal: "Terjadwal",
    selesai: "Selesai",
    dibatalkan: "Dibatalkan",
  };
  const colors = {
    terjadwal: { background: "#fff4df", color: "#b7791f" },
    selesai: { background: "#e5f7ed", color: "#25834e" },
    dibatalkan: { background: "#fde8e8", color: "#c53030" },
  };

  return (
    <span style={{ ...badgeStyle, ...(colors[status] || {}) }}>
      {labels[status] || status}
    </span>
  );
}

function DetailItem({ label, value }) {
  return (
    <div style={detailItemStyle}>
      <span style={detailLabelStyle}>{label}</span>
      <strong style={{ color: "#333" }}>{value}</strong>
    </div>
  );
}

const pageStyle = { padding: 30, fontFamily: "Arial, sans-serif" };
const pageHeaderStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 15, flexWrap: "wrap", marginBottom: 25 };
const statsGridStyle = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 15, marginBottom: 25 };
const statCardStyle = { background: "white", padding: 20, borderRadius: 12, boxShadow: "0 2px 10px rgba(0,0,0,.06)" };
const containerStyle = { background: "white", padding: 20, borderRadius: 12, boxShadow: "0 2px 10px rgba(0,0,0,.06)" };
const toolbarHeaderStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 20 };
const addButtonStyle = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "10px 15px", border: 0, borderRadius: 8, background: "#bd7743", color: "white", cursor: "pointer", fontWeight: 600 };
const secondaryButtonStyle = { display: "inline-flex", alignItems: "center", gap: 7, padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, background: "white", color: "#555", cursor: "pointer" };
const formStyle = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12, marginBottom: 25, padding: 18, background: "#f7f8fa", borderRadius: 10 };
const inputStyle = { width: "100%", boxSizing: "border-box", padding: 11, border: "1px solid #ddd", borderRadius: 8, background: "white" };
const fieldLabelStyle = { display: "flex", flexDirection: "column", gap: 6, color: "#666", fontSize: 13 };
const infoBoxStyle = { padding: 12, borderRadius: 8, background: "#fff4df", color: "#80552d", fontSize: 13, lineHeight: 1.7 };
const errorStyle = { gridColumn: "1 / -1", padding: "11px 13px", background: "#fde8e8", color: "#c53030", borderRadius: 8, fontSize: 13 };
const successStyle = { padding: "11px 13px", marginBottom: 14, background: "#e5f7ed", color: "#25834e", borderRadius: 8, fontSize: 13 };
const filterToolbarStyle = { display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 20 };
const searchWrapperStyle = { flex: 1, minWidth: 200, display: "flex", alignItems: "center", gap: 10, border: "1px solid #ddd", borderRadius: 8, padding: "0 10px" };
const searchInputStyle = { width: "100%", padding: "10px 0", border: 0, outline: "none" };
const selectStyle = { padding: "9px 10px", border: "1px solid #ddd", borderRadius: 8, background: "white" };
const tableStyle = { width: "100%", minWidth: 1050, borderCollapse: "collapse" };
const headerCellStyle = { padding: 13, textAlign: "left", background: "#f5f6fa", color: "#555" };
const cellStyle = { padding: 13, borderBottom: "1px solid #eee", textAlign: "left" };
const emptyCellStyle = { ...cellStyle, textAlign: "center", color: "#888" };
const nameButtonStyle = { padding: 0, border: 0, background: "none", color: "#bd7743", fontWeight: 600, cursor: "pointer", textAlign: "left" };
const detailButtonStyle = { display: "flex", alignItems: "center", justifyContent: "center", padding: 8, border: "1px solid #ddd", borderRadius: 7, background: "white", color: "#555", cursor: "pointer" };
const deleteButtonStyle = { ...detailButtonStyle, color: "#c53030" };
const badgeStyle = { display: "inline-block", padding: "6px 11px", borderRadius: 20, fontSize: 12, fontWeight: 600 };
const overlayStyle = { position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 1000 };
const modalStyle = { width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto", background: "white", borderRadius: 14, padding: 24, boxShadow: "0 10px 35px rgba(0,0,0,.2)" };
const modalHeaderStyle = { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 15, paddingBottom: 18, borderBottom: "1px solid #eee" };
const closeButtonStyle = { border: 0, background: "transparent", cursor: "pointer", color: "#666", padding: 4 };
const detailListStyle = { display: "flex", flexDirection: "column", gap: 18, padding: "22px 0" };
const detailItemStyle = { display: "flex", flexDirection: "column", gap: 7 };
const detailLabelStyle = { color: "#888", fontSize: 13 };
const modalFooterStyle = { display: "flex", justifyContent: "flex-end", gap: 10, borderTop: "1px solid #eee", paddingTop: 18 };

export default AdminSchedules;
