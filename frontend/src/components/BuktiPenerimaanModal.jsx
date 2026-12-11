import React from 'react';
import { FiX, FiDownload, FiExternalLink, FiTruck, FiUser, FiCalendar, FiCheckCircle } from 'react-icons/fi';
import { useDamaco } from '../context/DamacoContext';

const BuktiPenerimaanModal = () => {
  const {
    isReceiptProofModalOpen,
    closeReceiptProofPreview,
    receiptProofModalOrder: order,
    downloadReceiptProofFile,
  } = useDamaco();

  if (!isReceiptProofModalOpen || !order) return null;

  const fileName = order.receiptProofFileName || 'Bukti_Penerimaan.jpg';
  const isPdf =
    order.receiptProofFileType === 'application/pdf' ||
    fileName.toLowerCase().endsWith('.pdf') ||
    (order.receiptProofFileUrl && order.receiptProofFileUrl.startsWith('data:application/pdf'));

  const fileUrl = order.receiptProofFileUrl;

  const handleDownload = () => {
    downloadReceiptProofFile(order);
  };

  return (
    <div
      className="damaco-modal-backdrop"
      style={{ zIndex: 160, backgroundColor: 'rgba(15, 23, 42, 0.82)', backdropFilter: 'blur(5px)' }}
      onClick={closeReceiptProofPreview}
    >
      <div
        className="damaco-modal-container"
        style={{
          maxWidth: isPdf ? '880px' : '720px',
          width: '95%',
          maxHeight: '92vh',
          backgroundColor: '#0F172A',
          color: '#F8FAFC',
          borderRadius: 16,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '14px 20px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            backgroundColor: '#1E293B',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 8,
                backgroundColor: isPdf ? '#DC2626' : '#16A34A',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: 11,
                flexShrink: 0,
              }}
            >
              {isPdf ? 'PDF' : 'IMG'}
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 14.5,
                  color: '#FFFFFF',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
                title={fileName}
              >
                {fileName}
              </div>
              <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 1 }}>
                Penerima: <strong style={{ color: '#E2E8F0' }}>{order.receiptProofReceiver || order.customerNama}</strong> • Pesanan #{order.nomor}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <button
              type="button"
              onClick={handleDownload}
              style={{
                background: '#286845',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 14px',
                borderRadius: 8,
                cursor: 'pointer',
                fontSize: 12.5,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                transition: 'background 0.2s',
              }}
              title="Unduh berkas bukti penerimaan customer"
            >
              <FiDownload size={14} /> Unduh Berkas
            </button>

            {fileUrl && (
              <a
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: '#F8FAFC',
                  padding: '7px 12px',
                  borderRadius: 8,
                  fontSize: 12.5,
                  fontWeight: 500,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  textDecoration: 'none',
                }}
                title="Buka berkas di tab baru browser"
              >
                <FiExternalLink size={13} /> Tab Baru
              </a>
            )}

            <button
              type="button"
              onClick={closeReceiptProofPreview}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#94A3B8',
                cursor: 'pointer',
                padding: '6px',
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              aria-label="Tutup preview"
            >
              <FiX size={20} />
            </button>
          </div>
        </div>

        {/* Info Strip (Catatan & Detail Penerima) */}
        {(order.receiptProofNote || order.receiptProofDate) && (
          <div
            style={{
              padding: '10px 20px',
              backgroundColor: 'rgba(30, 41, 59, 0.7)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              fontSize: 12,
              color: '#CBD5E1',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 16,
              alignItems: 'center',
            }}
          >
            {order.receiptProofDate && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <FiCalendar size={13} color="#94A3B8" /> Tanggal Terima: <strong style={{ color: '#F1F5F9' }}>{order.receiptProofDate}</strong>
              </span>
            )}
            {order.receiptProofReceiver && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <FiUser size={13} color="#94A3B8" /> PIC: <strong style={{ color: '#F1F5F9' }}>{order.receiptProofReceiver}</strong>
              </span>
            )}
            {order.receiptProofNote && (
              <div style={{ width: '100%', marginTop: 2, color: '#93C5FD', fontStyle: 'italic' }}>
                "{order.receiptProofNote}"
              </div>
            )}
          </div>
        )}

        {/* Modal Content Preview */}
        <div
          style={{
            flex: 1,
            overflow: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            minHeight: '400px',
            backgroundColor: '#090D16',
          }}
        >
          {fileUrl ? (
            isPdf ? (
              <iframe
                src={fileUrl}
                title={fileName}
                style={{
                  width: '100%',
                  height: '75vh',
                  border: 'none',
                  borderRadius: 8,
                  backgroundColor: '#FFFFFF',
                }}
              />
            ) : (
              <div style={{ textAlign: 'center', width: '100%' }}>
                <img
                  src={fileUrl}
                  alt="Bukti Penerimaan Barang"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '75vh',
                    objectFit: 'contain',
                    borderRadius: 8,
                    boxShadow: '0 12px 35px rgba(0, 0, 0, 0.6)',
                  }}
                />
              </div>
            )
          ) : (
            <div style={{ textAlign: 'center', padding: '48px 24px' }}>
              <div style={{ color: '#94A3B8', fontSize: 48, marginBottom: 16 }}>📦</div>
              <div style={{ color: '#64748B', fontSize: 14, lineHeight: 1.6 }}>
                Berkas bukti penerimaan belum tersedia atau tidak tersimpan di sesi ini.<br />
                Customer dapat mengunggah kembali foto atau berkas tanda terima.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BuktiPenerimaanModal;

