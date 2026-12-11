import React, { useState, useEffect } from 'react';
import {
  FiX,
  FiUpload,
  FiCheck,
  FiTruck,
  FiUser,
  FiCalendar,
  FiFileText,
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const UploadBuktiPenerimaanModal = ({ isOpen, onClose, order, onSubmitReceiptProof }) => {
  const [fileBukti, setFileBukti] = useState(null);
  const [receiverName, setReceiverName] = useState('');
  const [receivedDate, setReceivedDate] = useState(new Date().toISOString().split('T')[0]);
  const [catatan, setCatatan] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen || !order) return;
    setFileBukti(null);
    setReceiverName(order.customerNama || order.contact || '');
    setReceivedDate(new Date().toISOString().split('T')[0]);
    setCatatan('Barang dan kelengkapan unit telah diterima dalam kondisi baik, lengkap, dan berfungsi normal.');
    setIsSubmitting(false);
  }, [isOpen, order]);

  if (!isOpen || !order) return null;

  const isAmbilMandiri =
    (order.metodePengiriman || '').toLowerCase().includes('ambil mandiri') ||
    (order.ekspedisi || '').toLowerCase().includes('ambil mandiri');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFileBukti(e.target.files[0]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFileBukti(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fileBukti) {
      toast.error('Mohon lampirkan foto fisik barang diterima / surat jalan / BAST yang ditandatangani.');
      return;
    }
    if (!receiverName.trim()) {
      toast.error('Mohon isi nama PIC penerima barang.');
      return;
    }

    setIsSubmitting(true);

    const submit = (filePreview) => {
      onSubmitReceiptProof({
        orderId: order.id,
        orderNomor: order.nomor,
        fileName: fileBukti.name,
        fileType: fileBukti.type || (fileBukti.name?.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
        filePreview,
        receiverName: receiverName.trim(),
        receivedDate,
        note: catatan.trim(),
      });
      setIsSubmitting(false);
      onClose();
    };

    try {
      const reader = new FileReader();
      reader.onload = (ev) => submit(ev.target.result);
      reader.onerror = () => submit(null);
      reader.readAsDataURL(fileBukti);
    } catch {
      submit(null);
    }
  };

  return (
    <div className="kirim-po-modal-backdrop" onClick={onClose} style={{ zIndex: 120 }}>
      <div className="kirim-po-modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 540 }}>
        {/* Header */}
        <div className="kirim-po-header">
          <div className="kirim-po-header-titles">
            <h2 className="kirim-po-title font-serif">
              {isAmbilMandiri ? 'Konfirmasi Pengambilan Unit' : 'Konfirmasi Penerimaan Barang'}
            </h2>
            <p className="kirim-po-subtitle">
              Pesanan #{order.nomor} • {order.customerNama}
            </p>
          </div>
          <button
            type="button"
            className="kirim-po-btn-close"
            onClick={onClose}
            aria-label="Tutup modal"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="kirim-po-form-body">
          {/* Info Pengiriman / Pengambilan */}
          <div
            style={{
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: 10,
              padding: '12px 14px',
              marginBottom: 16,
              fontSize: 12.5,
              color: '#334155',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: '#0F172A' }}>
              <FiTruck size={15} color="#286845" />
              <span>{isAmbilMandiri ? 'Pengambilan di Gudang Pusat Cikarang' : (order.ekspedisi || 'Damaco Direct Secure Fleet')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
              <span>No. Resi / BAST: <strong style={{ color: '#286845' }}>{order.noResi || order.nomorResi || '-'}</strong></span>
              <span>Total Unit: <strong>{order.detail || order.ringkasan || '1 Paket Drone & Kelengkapan'}</strong></span>
            </div>
          </div>

          {/* Upload Dropzone */}
          <div className="kirim-po-field-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label className="kirim-po-label" style={{ margin: 0 }}>
                Foto Bukti Barang Telah Diterima / Surat Jalan / BAST <span style={{ color: '#E53935' }}>*</span>
              </label>
              <span style={{ fontSize: 11, color: '#64748B' }}>JPG, PNG, atau PDF</span>
            </div>

            <div
              className={`kirim-po-dropzone ${fileBukti ? 'has-file' : ''}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => document.getElementById('file-upload-penerimaan').click()}
              style={{
                border: fileBukti ? '2px solid #286845' : '2px dashed #CBD5E1',
                borderRadius: 10,
                padding: '20px 16px',
                textAlign: 'center',
                cursor: 'pointer',
                backgroundColor: fileBukti ? '#F0FDF4' : '#FAFAFA',
                transition: 'all 0.2s',
              }}
            >
              <input
                id="file-upload-penerimaan"
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />

              {fileBukti ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: '50%',
                      backgroundColor: '#DCFCE7',
                      color: '#16A34A',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FiCheck size={22} />
                  </div>
                  <strong style={{ fontSize: 13, color: '#0F172A', wordBreak: 'break-all' }}>
                    {fileBukti.name}
                  </strong>
                  <span style={{ fontSize: 11.5, color: '#64748B' }}>
                    {(fileBukti.size / 1024).toFixed(1)} KB • Klik untuk mengganti berkas
                  </span>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: '50%',
                      backgroundColor: '#E2E8F0',
                      color: '#475569',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FiUpload size={20} />
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>
                    Pilih Berkas atau Tarik ke Sini
                  </div>
                  <span style={{ fontSize: 11.5, color: '#94A3B8' }}>
                    Lampirkan foto fisik barang saat diterima, unboxing, atau surat jalan/BAST bertanda tangan
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Row Nama Penerima & Tanggal */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 14 }}>
            <div className="kirim-po-field-group">
              <label className="kirim-po-label">
                <FiUser size={12} style={{ display: 'inline', marginRight: 4 }} />
                Nama PIC Penerima <span style={{ color: '#E53935' }}>*</span>
              </label>
              <input
                type="text"
                className="kirim-po-input"
                placeholder="Contoh: Bpk. Rahmat (Gudang/Site)"
                value={receiverName}
                onChange={(e) => setReceiverName(e.target.value)}
                required
              />
            </div>
            <div className="kirim-po-field-group">
              <label className="kirim-po-label">
                <FiCalendar size={12} style={{ display: 'inline', marginRight: 4 }} />
                Tanggal Penerimaan
              </label>
              <input
                type="date"
                className="kirim-po-input"
                value={receivedDate}
                onChange={(e) => setReceivedDate(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Catatan Penerimaan Customer */}
          <div className="kirim-po-field-group" style={{ marginTop: 12 }}>
            <label className="kirim-po-label">
              Catatan Penerimaan / Kondisi Barang
            </label>
            <textarea
              className="kirim-po-input"
              rows={3}
              placeholder="Contoh: Unit dan segel paking kayu diterima utuh tanpa kerusakan. BAST telah ditandatangani."
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            />
          </div>

          {/* Actions */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: 10,
              marginTop: 20,
              paddingTop: 14,
              borderTop: '1px solid #E2E8F0',
            }}
          >
            <button
              type="button"
              className="damaco-btn damaco-btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Batal
            </button>
            <button
              type="submit"
              className="damaco-btn damaco-btn-primary"
              disabled={isSubmitting}
              style={{
                backgroundColor: '#286845',
                color: '#fff',
                padding: '9px 20px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {isSubmitting ? 'Mengunggah...' : 'Kirim Konfirmasi Penerimaan →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadBuktiPenerimaanModal;

