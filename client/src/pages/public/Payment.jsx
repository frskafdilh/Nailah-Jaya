import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, QrCode, Wallet, MessageCircle,} from "lucide-react";

function Payment() {
  const location = useLocation();
  const navigate = useNavigate();

  const registration = location.state?.registration;
  const selectedPackage = location.state?.selectedPackage;

  const [method, setMethod] = useState("qris");
  const [paymentType, setPaymentType] = useState("dp");

  const adminWhatsApp = "628153399639";

  if (!registration || !selectedPackage) {
    return (
      <section className="payment">
        <div className="payment-container payment-empty">
          <h2>Data pendaftaran tidak ditemukan</h2>
          <p>Silakan lengkapi formulir pendaftaran terlebih dahulu.</p>
          <button
            type="button"
            className="payment-button"
            onClick={() => navigate("/register")}
          >
            Kembali ke Pendaftaran
          </button>
        </div>
      </section>
    );
  }

  const price = Number(selectedPackage.price);
  const dpAmount = Math.ceil(price * 0.5);

  const amount =
    method === "cash"
      ? price
      : paymentType === "dp"
        ? dpAmount
        : price;

  const formatPrice = (value) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(value);

  const handleBack = () => {
    navigate("/register", {
      state: {
        packageName: selectedPackage.name,
        registration,
      },
    });
  };

  const handleWhatsApp = () => {
    const paymentName =
      method === "cash"
        ? "Cash"
        : paymentType === "dp"
          ? "QRIS - DP 50%"
          : "QRIS - Lunas";

    const paymentDescription =
      method === "cash"
        ? `Pembayaran dilakukan langsung pada hari pertama latihan.\nNominal pembayaran: ${formatPrice(price)}`
        : `Nominal pembayaran: ${formatPrice(amount)}\nSaya akan mengirimkan bukti pembayaran melalui chat ini.`;

    const message = `
Halo Admin NAILAH JAYA, saya ingin mengonfirmasi pendaftaran kursus mengemudi.

DATA CALON SISWA
Nama: ${registration.name}
Nomor WhatsApp: ${registration.phone}
Alamat: ${registration.address}

DETAIL KURSUS
Paket Kursus: ${selectedPackage.name}
Durasi: ${selectedPackage.duration}
Total Harga: ${formatPrice(price)}

DETAIL PEMBAYARAN
Metode: ${paymentName}
${paymentDescription}

Mohon bantuannya untuk memeriksa pendaftaran saya.

Terima kasih.
    `.trim();

    window.open(
      `https://wa.me/${adminWhatsApp}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <section className="payment">
      <div className="payment-container">
        <button
          type="button"
          className="payment-back"
          onClick={handleBack}
        >
          <ArrowLeft size={18} />
          Kembali
        </button>

        <div className="payment-heading">
          <span>NAILAH JAYA</span>
          <h1>Pembayaran Kursus</h1>
          <p>
            Pilih metode pembayaran dan lanjutkan konfirmasi melalui
            WhatsApp Admin.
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
                <span>Alamat</span>
                <strong>{registration.address}</strong>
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
                  className={`payment-method ${method === "qris" ? "active" : ""}`}
                  onClick={() => setMethod("qris")}
                >
                  <QrCode size={22} />
                  <span>QRIS</span>
                  <small>Transfer melalui QRIS</small>
                </button>

                <button
                  type="button"
                  className={`payment-method ${method === "cash" ? "active" : ""}`}
                  onClick={() => setMethod("cash")}
                >
                  <Wallet size={22} />
                  <span>Cash</span>
                  <small>Bayar saat hari latihan</small>
                </button>
              </div>

              {method === "qris" && (
                <>
                  <h3 className="payment-subtitle">
                    Pilihan Pembayaran
                  </h3>

                  <div className="payment-options">
                    <label className={paymentType === "dp" ? "active" : ""}>
                      <input
                        type="radio"
                        name="paymentType"
                        value="dp"
                        checked={paymentType === "dp"}
                        onChange={() => setPaymentType("dp")}
                      />
                      <span>
                        <strong>DP 50%</strong>
                        <small>{formatPrice(dpAmount)}</small>
                      </span>
                    </label>

                    <label className={paymentType === "full" ? "active" : ""}>
                      <input
                        type="radio"
                        name="paymentType"
                        value="full"
                        checked={paymentType === "full"}
                        onChange={() => setPaymentType("full")}
                      />
                      <span>
                        <strong>Bayar Lunas</strong>
                        <small>{formatPrice(price)}</small>
                      </span>
                    </label>
                  </div>

                  <div className="payment-qr">
                    <div className="payment-qr-placeholder">
                      <QrCode size={68} />
                      <strong>QRIS NAILAH JAYA</strong>
                      <span>Menunggu QRIS resmi dari mitra</span>
                    </div>

                    <p>
                      Setelah QRIS resmi tersedia, lakukan pembayaran
                      sesuai nominal yang dipilih. Kirim bukti pembayaran
                      melalui WhatsApp Admin untuk proses verifikasi.
                    </p>
                  </div>
                </>
              )}

              {method === "cash" && (
                <div className="payment-cash-info">
                  <Wallet size={28} />
                  <h3>Pembayaran Tunai</h3>
                  <p>
                    Pembayaran dilakukan langsung kepada mitra pada
                    hari pertama latihan. Anda tidak perlu membayar
                    sekarang.
                  </p>
                  <strong>{formatPrice(price)}</strong>
                  <span>Total pembayaran saat hari latihan</span>
                </div>
              )}
            </div>
          </div>

          <div className="payment-summary">
            <h2>Detail Pembayaran</h2>

            <div className="payment-detail">
              <span>Metode</span>
              <strong>{method === "qris" ? "QRIS" : "Cash"}</strong>
            </div>

            <div className="payment-detail">
              <span>Jenis Pembayaran</span>
              <strong>
                {method === "cash"
                  ? "Bayar saat latihan"
                  : paymentType === "dp"
                    ? "DP 50%"
                    : "Lunas"}
              </strong>
            </div>

            <div className="payment-summary-total">
              <span>
                {method === "cash"
                  ? "Total Pembayaran"
                  : "Jumlah Pembayaran"}
              </span>
              <h2>{formatPrice(amount)}</h2>
            </div>

            <button
              type="button"
              className="payment-button"
              onClick={handleWhatsApp}
            >
              <MessageCircle size={19} />
              Konfirmasi melalui WhatsApp
            </button>

            <p className="payment-note">
              {method === "qris"
                ? "Konfirmasi akan diteruskan ke WhatsApp Admin. Pembayaran perlu diperiksa dan disetujui oleh Admin."
                : "Konfirmasi pendaftaran melalui WhatsApp. Pembayaran dilakukan pada hari pertama latihan."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Payment;
