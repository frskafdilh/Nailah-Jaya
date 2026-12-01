import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  QrCode,
  Wallet,
  MessageCircle,
} from "lucide-react";
import qrisImage from "../../assets/qris.jpeg";

const API_URL = "/api";
const ADMIN_WHATSAPP = "628153399639";

function Payment() {
  const location = useLocation();
  const navigate = useNavigate();

  const registration = location.state?.registration;
  const selectedPackage = location.state?.selectedPackage;

  const paymentMode = location.state?.paymentMode || "awal";
  const remainingAmount = Number(
    location.state?.remainingAmount || 0
  );
  const isInstallment = paymentMode === "pelunasan";

  const [method, setMethod] = useState("qris");
  const [paymentType, setPaymentType] = useState("dp");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const formatPrice = (value) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(value);

  if (!registration || !selectedPackage) {
    return (
      <section className="payment">
        <div className="payment-container payment-empty">
          <h2>Data pendaftaran tidak ditemukan</h2>
          <p>
            Silakan buka kembali halaman pembayaran dari dashboard.
          </p>
          <button
            type="button"
            className="payment-button"
            onClick={() => navigate("/student/detail?tab=pendaftaran")}
          >
            Kembali
          </button>
        </div>
      </section>
    );
  }

  const token = localStorage.getItem("token");
  const price = Number(selectedPackage.price);
  const dpAmount = Math.ceil(price * 0.5);

  const amount = isInstallment
    ? remainingAmount
    : paymentType === "dp"
      ? dpAmount
      : price;

  const paymentDescription = isInstallment
    ? "Pelunasan"
    : paymentType === "dp"
      ? "DP 50%"
      : "Lunas";

  const handleBack = () => {
    if (isInstallment) {
      navigate("/student/detail?tab=pendaftaran");
      return;
    }

    navigate("/register", {
      state: {
        packageId: selectedPackage.id,
        packageName: selectedPackage.name,
      },
    });
  };

  const handleWhatsApp = async () => {
    setError("");

    if (!token) {
      navigate("/login", {
        state: location.state,
      });
      return;
    }

    if (!registration.id) {
      setError("ID pendaftaran tidak ditemukan.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Harga paket kursus tidak valid.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Jumlah pembayaran tidak valid.");
      return;
    }

    if (
      isInstallment &&
      (!Number.isFinite(remainingAmount) || remainingAmount <= 0)
    ) {
      setError("Sisa tagihan tidak valid.");
      return;
    }

    const whatsappWindow = window.open("about:blank", "_blank");

    try {
      setSubmitting(true);

      const paymentMethod =
        method === "qris" ? "transfer" : "tunai";

      const paymentName =
        method === "qris" ? "QRIS" : "Tunai";

      const response = await fetch(`${API_URL}/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          registration_id: Number(registration.id),
          amount,
          payment_type: paymentMethod,
          notes: `${paymentDescription} melalui ${paymentName}`,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Gagal mencatat pembayaran."
        );
      }

      const paymentId = result.data?.id || "-";

      const paymentDescriptionText =
        method === "qris"
          ? "Saya melakukan pembayaran melalui QRIS dan mengirimkan bukti pembayaran melalui chat ini."
          : "Saya akan melakukan pembayaran tunai pada hari pertama latihan. Pembayaran belum saya serahkan.";

      const message = `
Halo Admin NAILAH JAYA, saya ingin mengonfirmasi pembayaran kursus mengemudi.

DATA SISWA
Nama: ${registration.name}
Nomor WhatsApp: ${registration.phone}
Cabang: ${registration.branch_name || "-"}

DETAIL KURSUS
Paket Kursus: ${selectedPackage.name}
Durasi: ${selectedPackage.duration || "-"}
Total Harga: ${formatPrice(price)}

DETAIL PEMBAYARAN
ID Pembayaran: ${paymentId}
Metode: ${paymentName}
Jenis Pembayaran: ${paymentDescription}
Jumlah Pembayaran: ${formatPrice(amount)}

${paymentDescriptionText}

Mohon bantuannya untuk memeriksa pembayaran saya.

Terima kasih.
      `.trim();

      const whatsappUrl =
        `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`;

      if (whatsappWindow) {
        whatsappWindow.location.href = whatsappUrl;
      } else {
        window.location.href = whatsappUrl;
      }

      navigate("/student/dashboard");
    } catch (err) {
      if (whatsappWindow) {
        whatsappWindow.close();
      }

      setError(
        err.message || "Terjadi kesalahan saat mencatat pembayaran."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="payment">
      <div className="payment-container">
        <button
          type="button"
          className="payment-back"
          onClick={handleBack}
          disabled={submitting}
        >
          <ArrowLeft size={18} />
          Kembali
        </button>

        <div className="payment-heading">
          <span>NAILAH JAYA</span>
          <h1>
            {isInstallment
              ? "Pembayaran Pelunasan"
              : "Pembayaran Kursus"}
          </h1>
          <p>
            Pilih metode pembayaran dan lanjutkan konfirmasi
            melalui WhatsApp Admin.
          </p>
        </div>

        <div className="payment-content">
          <div className="payment-main">
            <div className="payment-card">
              <h2>Ringkasan Pendaftaran</h2>

              <div className="payment-detail">
                <span>Nama Siswa</span>
                <strong>{registration.name}</strong>
              </div>

              <div className="payment-detail">
                <span>Nomor WhatsApp</span>
                <strong>{registration.phone}</strong>
              </div>

              <div className="payment-detail">
                <span>Cabang</span>
                <strong>{registration.branch_name || "-"}</strong>
              </div>

              <div className="payment-detail">
                <span>Paket Kursus</span>
                <strong>{selectedPackage.name}</strong>
              </div>

              <div className="payment-total">
                <span>Total Harga Kursus</span>
                <h3>{formatPrice(price)}</h3>
              </div>
            </div>

            <div className="payment-card">
              <h2>Metode Pembayaran</h2>

              <div className="payment-methods">
                <button
                  type="button"
                  className={`payment-method ${
                    method === "qris" ? "active" : ""
                  }`}
                  onClick={() => setMethod("qris")}
                  disabled={submitting}
                >
                  <QrCode size={22} />
                  <span>QRIS</span>
                  <small>Transfer melalui QRIS</small>
                </button>

                <button
                  type="button"
                  className={`payment-method ${
                    method === "cash" ? "active" : ""
                  }`}
                  onClick={() => setMethod("cash")}
                  disabled={submitting}
                >
                  <Wallet size={22} />
                  <span>Tunai</span>
                  <small>Bayar saat hari latihan</small>
                </button>
              </div>

              <h3 className="payment-subtitle">
                Pilihan Pembayaran
              </h3>

              {isInstallment ? (
                <div className="payment-options">
                  <label className="active">
                    <span>
                      <strong>Pelunasan</strong>
                      <small>
                        {formatPrice(remainingAmount)}
                      </small>
                    </span>
                  </label>
                </div>
              ) : (
                <div className="payment-options">
                  <label
                    className={
                      paymentType === "dp" ? "active" : ""
                    }
                  >
                    <input
                      type="radio"
                      name="paymentType"
                      value="dp"
                      checked={paymentType === "dp"}
                      onChange={() => setPaymentType("dp")}
                      disabled={submitting}
                    />
                    <span>
                      <strong>DP 50%</strong>
                      <small>{formatPrice(dpAmount)}</small>
                    </span>
                  </label>

                  <label
                    className={
                      paymentType === "full" ? "active" : ""
                    }
                  >
                    <input
                      type="radio"
                      name="paymentType"
                      value="full"
                      checked={paymentType === "full"}
                      onChange={() => setPaymentType("full")}
                      disabled={submitting}
                    />
                    <span>
                      <strong>Bayar Lunas</strong>
                      <small>{formatPrice(price)}</small>
                    </span>
                  </label>
                </div>
              )}

              {method === "qris" && (
                <div className="payment-qr">
                  <img
                    src={qrisImage}
                    alt="QRIS NAILAH JAYA"
                    className="payment-qr-image"
                  />

                  <p>
                    Scan QRIS untuk melakukan pembayaran sesuai
                    nominal yang dipilih. Setelah membayar, kirim
                    bukti pembayaran melalui WhatsApp Admin untuk
                    proses verifikasi.
                  </p>
                </div>
              )}

              {method === "cash" && (
                <div className="payment-cash-info">
                  <Wallet size={28} />
                  <h3>Pembayaran Tunai</h3>
                  <p>
                    Pembayaran dilakukan langsung kepada mitra
                    pada hari pertama latihan.
                  </p>
                  <strong>{formatPrice(amount)}</strong>
                  <span>
                    {isInstallment
                      ? "Pembayaran pelunasan saat hari latihan"
                      : paymentType === "dp"
                        ? "Pembayaran DP 50% saat hari latihan"
                        : "Pembayaran lunas saat hari latihan"}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="payment-summary">
            <h2>Detail Pembayaran</h2>

            <div className="payment-detail">
              <span>Metode</span>
              <strong>
                {method === "qris" ? "QRIS" : "Tunai"}
              </strong>
            </div>

            <div className="payment-detail">
              <span>Jenis Pembayaran</span>
              <strong>{paymentDescription}</strong>
            </div>

            <div className="payment-summary-total">
              <span>Jumlah Pembayaran</span>
              <h2>{formatPrice(amount)}</h2>
            </div>

            {error && (
              <p className="form-error">{error}</p>
            )}

            <button
              type="button"
              className="payment-button"
              onClick={handleWhatsApp}
              disabled={submitting}
            >
              <MessageCircle size={19} />
              {submitting
                ? "Mencatat Pembayaran..."
                : "Konfirmasi melalui WhatsApp"}
            </button>

            <p className="payment-note">
              {method === "qris"
                ? "Pembayaran menunggu verifikasi Admin setelah bukti pembayaran dikirim."
                : "Pembayaran tunai dilakukan pada hari pertama latihan dan diverifikasi Admin setelah diterima."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Payment;
