import React from 'react';
import { FiX, FiDownload, FiExternalLink, FiFileText, FiCheckCircle } from 'react-icons/fi';
import { useDamaco } from '../context/DamacoContext';

const BuktiPembayaranModal = () => {
  const {
    isProofModalOpen,
    closeProofPreview,
    proofModalOrder: order,
    downloadProofFile,
  } = useDamaco();

  if (!isProofModalOpen || !order) return null;

  const fileName = order.proofFileName || 'Bukti_Transfer.jpg';
  const isPdf =
    order.proofFileType === 'application/pdf' ||
    fileName.toLowerCase().endsWith('.pdf') ||
    (order.proofFileUrl && order.proofFileUrl.startsWith('data:application/pdf'));

  const fileUrl = order.proofFileUrl;

  const handleDownload = () => {
    downloadProofFile(order);
  };

  return (
    <div
      className="damaco-modal-backdrop"
      style={{ zIndex: 150, backgroundColor: 'rgba(15, 23, 42, 0.78)', backdropFilter: 'blur(5px)' }}
      onClick={closeProofPreview}
    >
      <div
        className="damaco-modal-container"
        style={{
          maxWidth: isPdf ? '880px' : '680px',
          width: '95%',
          maxHeight: '92vh',
          backgroundColor: '#0F172A',
          color: '#F8FAFC',
          borderRadius: 16,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)',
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
                width: 36,
                height: 36,
                borderRadius: 8,
                backgroundColor: isPdf ? '#DC2626' : '#0284C7',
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
                Pengirim: <strong style={{ color: '#E2E8F0' }}>{order.namaPengirim || order.customerNama}</strong> • {order.bankPengirim || 'Bank Mandiri'} • Rp {(order.total || 0).toLocaleString('id-ID')}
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
              title="Unduh berkas bukti pembayaran customer ke komputer"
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
              onClick={closeProofPreview}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#94A3B8',
                cursor: 'pointer',
                padding: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 8,
              }}
              aria-label="Tutup pratinjau"
            >
              <FiX size={20} />
            </button>
          </div>
        </div>

        {/* Viewer Body: Shows ONLY the actual uploaded proof! */}
        <div
          style={{
            flex: 1,
            overflow: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            backgroundColor: '#090D16',
          }}
        >
          {fileUrl ? (
            isPdf ? (
              <iframe
                src={fileUrl}
                title="Dokumen Bukti Transfer"
                style={{
                  width: '100%',
                  height: '78vh',
                  border: 'none',
                  borderRadius: 8,
                  backgroundColor: '#FFFFFF',
                }}
              />
            ) : (
              <div style={{ textAlign: 'center', maxWidth: '100%', maxHeight: '78vh' }}>
                <img
                  src={fileUrl}
                  alt="Bukti Transfer Customer"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '78vh',
                    objectFit: 'contain',
                    borderRadius: 8,
                    boxShadow: '0 12px 35px rgba(0, 0, 0, 0.6)',
                  }}
                />
              </div>
            )
          ) : (
            /* Fallback netral jika berkas tidak tersimpan (sesi lama) */
            <div style={{ textAlign: 'center', padding: '48px 24px' }}>
              <div style={{ color: '#94A3B8', fontSize: 48, marginBottom: 16 }}>📄</div>
              <div style={{ color: '#64748B', fontSize: 14, lineHeight: 1.6 }}>
                Berkas bukti transfer tidak tersedia di sesi ini.<br />
                Minta customer untuk unggah ulang bukti pembayaran.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BuktiPembayaranModal;

