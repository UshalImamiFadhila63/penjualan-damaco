import React, { useRef } from 'react';
import {
  FiX,
  FiPrinter,
  FiDownload,
  FiCheckCircle,
  FiShare2,
  FiAlertCircle,
  FiFileText,
  FiCreditCard,
  FiExternalLink,
} from 'react-icons/fi';
import DamacoLogo from './DamacoLogo';
import { useDamaco } from '../context/DamacoContext';
import toast from 'react-hot-toast';
import html2pdf from 'html2pdf.js';

const CustomerPortalModal = () => {
  const {
    isCustomerModalOpen,
    setIsCustomerModalOpen,
    selectedOrderForCustomerView,
    orders,
  } = useDamaco();

  const printAreaRef = useRef(null);

  if (!isCustomerModalOpen) return null;

  // Always bind to the live order in orders array to keep status in real-time sync with Admin updates,
  // but preserve specific document preview metadata (docTitle, docType, docKode) passed into openCustomerView
  const baseOrder =
    (orders || []).find(
      (o) => o.id === selectedOrderForCustomerView?.id || o.nomor === selectedOrderForCustomerView?.nomor
    ) ||
    selectedOrderForCustomerView ||
    (orders && orders[0]) ||
    {};

  const order = {
    ...baseOrder,
    docTitle: selectedOrderForCustomerView?.docTitle || baseOrder.docTitle,
    docType: selectedOrderForCustomerView?.docType || baseOrder.docType,
    docKode: selectedOrderForCustomerView?.docKode || baseOrder.docKode,
    nomorDokumen: selectedOrderForCustomerView?.docKode || selectedOrderForCustomerView?.nomor || baseOrder.nomor,
  };

  const handlePrint = () => {
    const element = printAreaRef.current || document.getElementById('portal-document-paper-print');
    if (!element) return;

    const cleanNo = (order.nomorDokumen || order.nomor || 'DOKUMEN').replace(/[\/\\]/g, '-');
    const docTitle = `${(docInfo.headerTitle || 'DOKUMEN').replace(/\s+/g, '_')}_${cleanNo}`;

    // Gunakan iframe khusus tersembunyi agar preview cetak terisolasi dan TIDAK PERNAH BLANK
    let printFrame = document.getElementById('print-iframe-helper');
    if (!printFrame) {
      printFrame = document.createElement('iframe');
      printFrame.id = 'print-iframe-helper';
      printFrame.style.position = 'fixed';
      printFrame.style.right = '0';
      printFrame.style.bottom = '0';
      printFrame.style.width = '0';
      printFrame.style.height = '0';
      printFrame.style.border = '0';
      document.body.appendChild(printFrame);
    }

    const frameDoc = printFrame.contentWindow.document;
    frameDoc.open();
    frameDoc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${docTitle}</title>
          <meta charset="utf-8" />
          <style>
            @page {
              size: A4 portrait;
              margin: 0; /* Menghilangkan URL localhost dan title header bawaan browser */
            }
            * {
              box-sizing: border-box;
              margin: 0;
              padding: 0;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
              color: #1E293B;
              background: #FFFFFF;
              padding: 14mm 16mm;
              margin: 0;
            }
            .portal-document-paper {
              width: 100%;
              background: #FFFFFF;
              color: #1E293B;
              padding: 0;
            }
            .doc-header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 16px;
            }
            .doc-company-sub {
              font-weight: 600;
              font-size: 13px;
              color: #18251F;
              margin-top: 6px;
            }
            .doc-company-address {
              font-size: 11.5px;
              color: #64748B;
              line-height: 1.5;
              margin-top: 2px;
            }
            .doc-title {
              font-family: Georgia, serif;
              font-size: 22px;
              font-weight: 700;
              color: #18251F;
              text-align: right;
              margin-bottom: 10px;
              letter-spacing: 0.05em;
            }
            .doc-meta-table td {
              font-size: 12px;
              padding: 2px 6px;
              text-align: right;
            }
            .doc-meta-table td:first-child {
              color: #64748B;
            }
            .doc-status-badge {
              padding: 2px 8px;
              border-radius: 9999px;
              font-size: 10.5px;
              font-weight: 600;
              display: inline-block;
            }
            .doc-divider {
              height: 1px;
              background: #E2E8F0;
              margin: 20px 0;
            }
            .doc-customer-section {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 20px;
              background: #FAF8F5 !important;
              padding: 16px 20px;
              border-radius: 12px;
              border: 1px solid #E2E8F0;
              margin-bottom: 24px;
            }
            .section-label {
              font-size: 10px;
              font-weight: 700;
              letter-spacing: 0.1em;
              color: #64748B;
              margin-bottom: 4px;
              display: block;
            }
            .customer-company-name {
              font-size: 15px;
              font-weight: 700;
              color: #18251F;
            }
            .customer-person, .customer-address, .delivery-spec, .delivery-notes {
              font-size: 11.5px;
              color: #475569;
              line-height: 1.4;
            }
            .doc-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 24px;
            }
            .doc-table th {
              background: #F1ECE4 !important;
              color: #18251F;
              font-size: 12px;
              font-weight: 600;
              padding: 10px 12px;
              text-align: left;
              border-bottom: 2px solid #E2E8F0;
            }
            .doc-table td {
              padding: 12px;
              font-size: 12.5px;
              border-bottom: 1px solid #F1F5F9;
            }
            .item-title {
              font-weight: 600;
              color: #18251F;
            }
            .item-sub {
              font-size: 11px;
              color: #64748B;
            }
            .doc-summary-grid {
              display: grid;
              grid-template-columns: 1fr 300px;
              gap: 28px;
              margin-top: 12px;
              padding-top: 16px;
              border-top: 1px solid #E2E8F0;
              page-break-inside: avoid;
            }
            .payment-bank-info .bank-card {
              background: #FAF8F5 !important;
              padding: 12px 16px;
              border-radius: 8px;
              border: 1px solid #E2E8F0;
              font-size: 11.5px;
              line-height: 1.6;
            }
            .totals-calculation {
              display: flex;
              flex-direction: column;
              gap: 8px;
            }
            .calc-row {
              display: flex;
              justify-content: space-between;
              font-size: 12.5px;
              color: #475569;
            }
            .calc-row.total-highlight {
              border-top: 2px solid #18251F;
              padding-top: 10px;
              margin-top: 6px;
              font-size: 14px;
              font-weight: 700;
              color: #18251F;
            }
            .grand-total-amount {
              font-size: 17px;
              color: #286845;
              font-weight: 700;
            }
            .doc-signatures {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 40px;
              margin-top: 36px;
              padding-top: 20px;
              page-break-inside: avoid;
            }
            .sig-box {
              display: flex;
              flex-direction: column;
            }
            .sig-label {
              font-size: 11.5px;
              color: #64748B;
              margin-bottom: 45px;
            }
            .sig-line {
              border-top: 1px solid #CBD5E1;
              padding-top: 6px;
              display: flex;
              flex-direction: column;
            }
            .sig-name {
              font-weight: 600;
              font-size: 12.5px;
              color: #18251F;
            }
            .sig-role {
              font-size: 11px;
              color: #64748B;
            }
          </style>
        </head>
        <body>
          <div class="portal-document-paper">
            ${element.innerHTML}
          </div>
        </body>
      </html>
    `);
    frameDoc.close();

    setTimeout(() => {
      printFrame.contentWindow.focus();
      printFrame.contentWindow.print();
    }, 350);
  };

  const handleDownloadPdf = () => {
    const element = printAreaRef.current || document.getElementById('portal-document-paper-print');
    if (!element) return;

    const cleanNo = (order.nomorDokumen || order.nomor || 'DOKUMEN').replace(/[\/\\]/g, '-');
    const filename = `${(docInfo.headerTitle || 'DOKUMEN').replace(/\s+/g, '_')}_${cleanNo}.pdf`;

    const opt = {
      margin: [10, 10, 10, 10],
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        letterRendering: true,
        backgroundColor: '#FFFFFF',
        logging: false,
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    };

    toast.loading('Menyiapkan dan mengunduh berkas PDF...', { id: 'pdf-toast' });
    html2pdf()
      .set(opt)
      .from(element)
      .save()
      .then(() => {
        toast.success(`Berkas ${filename} berhasil diunduh! 📄`, { id: 'pdf-toast' });
      })
      .catch((err) => {
        console.error('Gagal unduh PDF:', err);
        toast.error('Gagal mengunduh otomatis, silakan gunakan tombol Cetak.', { id: 'pdf-toast' });
      });
  };

  const handleDownloadAttachedProof = () => {
    const targetFilename = order.proofFileName || `BUKTI_TRANSFER_${(order.nomor || 'DAMACO').replace(/[\/\\]/g, '-')}.pdf`;
    if (order.proofFileUrl) {
      try {
        const a = document.createElement('a');
        a.href = order.proofFileUrl;
        a.download = targetFilename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        toast.success(`Mengunduh berkas ${targetFilename}... 📄`);
        return;
      } catch (err) {
        console.error('Direct download failed, falling back to pdf generator:', err);
      }
    }
    // Export this official payment confirmation receipt as PDF with the customer's attached filename
    const element = document.getElementById('portal-document-paper-print') || printAreaRef.current;
    if (!element) return;
    const opt = {
      margin: [10, 10, 10, 10],
      filename: targetFilename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#FFFFFF' },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    };
    toast.loading(`Menyiapkan unduhan ${targetFilename}...`, { id: 'pdf-toast' });
    html2pdf()
      .set(opt)
      .from(element)
      .save()
      .then(() => toast.success(`Berkas ${targetFilename} berhasil diunduh! 📄`, { id: 'pdf-toast' }))
      .catch(() => toast.error('Gagal mengunduh dokumen.', { id: 'pdf-toast' }));
  };

  const dpp = Math.round(order.total / 1.11);
  const pphOrPpn = order.total - dpp;
  const subtotalBeforeTax = dpp;

  // Deteksi jenis dokumen berdasarkan title atau nomor dokumen
  const getDocTypeInfo = () => {
    const title = (order.docTitle || '').toLowerCase();
    const nomor = (order.nomor || '').toUpperCase();

    if (title.includes('po damaco') || nomor.startsWith('PO/DMC')) {
      return {
        headerTitle: 'PO DAMACO (PURCHASE ORDER)',
        validityLabel: 'Syarat Pembayaran:',
        validityValue: 'Net 14 Hari Kerja',
        refText: `Mohon cantumkan nomor referensi ${order.nomor} pada proses penagihan & pengiriman.`,
        isDraft: false,
      };
    }
    if (title.includes('po') || title.includes('purchase order') || nomor.startsWith('PO/') || nomor.startsWith('PO-')) {
      return {
        headerTitle: 'PURCHASE ORDER',
        validityLabel: 'Syarat Pembayaran:',
        validityValue: 'Net 14 Hari Kerja',
        refText: `Mohon cantumkan nomor referensi ${order.nomor} pada saat penagihan.`,
        isDraft: false,
      };
    }
    if (title.includes('invoice') || nomor.startsWith('INV/')) {
      return {
        headerTitle: 'INVOICE TAGIHAN RESMI',
        validityLabel: 'Jatuh Tempo:',
        validityValue: '14 Hari Kalender',
        refText: `Mohon cantumkan nomor invoice ${order.nomor} pada berita transfer bank.`,
        isDraft: false,
      };
    }
    if (title.includes('kwitansi') || nomor.startsWith('KW/')) {
      return {
        headerTitle: 'KWITANSI PEMBAYARAN',
        validityLabel: 'Keterangan:',
        validityValue: 'Lunas / Terverifikasi',
        refText: 'Kwitansi ini adalah bukti pembayaran yang sah diterbitkan oleh sistem PT Damaco Teknologi Presisi.',
        isDraft: false,
      };
    }
    if (title.includes('faktur pajak') || nomor.startsWith('010.')) {
      return {
        headerTitle: 'FAKTUR PAJAK',
        validityLabel: 'Masa Pajak:',
        validityValue: new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }),
        refText: 'Faktur Pajak Elektronik resmi terdaftar di Direktorat Jenderal Pajak (DJP).',
        isDraft: false,
      };
    }
    if (title.includes('surat jalan') || nomor.startsWith('SJ/')) {
      return {
        headerTitle: 'SURAT JALAN / PENGIRIMAN',
        validityLabel: 'Status Kurir:',
        validityValue: 'Damaco Secure Fleet',
        refText: 'Barang diterima dalam kondisi baik, lengkap dengan segel distributor resmi.',
        isDraft: false,
      };
    }
    if (
      title.includes('bukti pembayaran') ||
      title.includes('bukti transfer') ||
      order.docType === 'bukti_pembayaran' ||
      nomor.startsWith('TRF/')
    ) {
      const isLunas = order.actionGroup === 'kirim_barang' || order.actionGroup === 'tutup_transaksi' || order.actionGroup === 'dalam_pengiriman_berjalan' || order.status === 'siap_dikirim' || order.status === 'selesai';
      return {
        headerTitle: 'BUKTI TRANSFER PEMBAYARAN',
        validityLabel: 'Status Verifikasi:',
        validityValue: isLunas ? 'Lunas / Terverifikasi Finance' : 'Menunggu Verifikasi Finance',
        statusDisplay: isLunas ? 'Lunas Terverifikasi' : 'Menunggu Verifikasi',
        statusTheme: isLunas ? 'approved' : 'waiting',
        refText: `Dokumen bukti transfer pembayaran customer untuk pesanan ${order.nomor}.`,
        isDraft: false,
      };
    }

    // Default: Dokumen Penawaran
    const isPenawaranWaiting =
      order.actionGroup === 'terbitkan_penawaran' ||
      order.status === 'draft_penawaran' ||
      order.status === 'menunggu_penawaran' ||
      order.statusType === 'menunggu_penawaran' ||
      order.isPenawaranTerbit === false;

    if (isPenawaranWaiting) {
      return {
        headerTitle: 'PERMINTAAN PENAWARAN (RFQ)',
        validityLabel: 'Status Permintaan:',
        validityValue: 'Menunggu Persetujuan Admin',
        statusDisplay: 'Menunggu Penawaran',
        statusTheme: 'waiting',
        refText: `Dokumen ini adalah rekapan permohonan penawaran harga. Surat Penawaran Harga resmi Damaco akan terbit setelah disetujui admin.`,
        isWaitingQuotation: true,
      };
    }

    return {
      headerTitle: 'PENAWARAN HARGA',
      validityLabel: 'Berlaku Hingga:',
      validityValue: order.masaBerlaku || '14 Hari Kerja',
      statusDisplay: 'Resmi Diterbitkan',
      statusTheme: 'approved',
      refText: `Mohon cantumkan nomor referensi ${order.nomor} pada berita transfer.`,
      isWaitingQuotation: false,
    };
  };

  const docInfo = getDocTypeInfo();

  const isInvoiceDoc = Boolean(
    order.docType === 'invoice' ||
    (order.docTitle || '').toLowerCase().includes('invoice') ||
    (order.nomorDokumen || order.nomor || '').toUpperCase().startsWith('INV/') ||
    (docInfo.headerTitle || '').includes('INVOICE')
  );

  const isBuktiPembayaranDoc = Boolean(
    order.docType === 'bukti_pembayaran' ||
    (order.docTitle || '').toLowerCase().includes('bukti pembayaran') ||
    (order.docTitle || '').toLowerCase().includes('bukti transfer') ||
    (docInfo.headerTitle || '').includes('BUKTI TRANSFER')
  );

  const parseSafeDate = (d) => {
    if (!d) return new Date();
    if (d instanceof Date && !isNaN(d.getTime())) return d;
    const parsed = new Date(d);
    if (!isNaN(parsed.getTime())) return parsed;
    return new Date();
  };

  const validInvoiceDate = parseSafeDate(order.tanggal);
  const invoiceDueDate = new Date(validInvoiceDate);
  invoiceDueDate.setDate(invoiceDueDate.getDate() + 14);

  const fmtDate = (d) => {
    try {
      const dateObj = typeof d === 'string' ? new Date(d) : d;
      if (isNaN(dateObj.getTime())) return typeof d === 'string' ? d : '';
      return dateObj.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
      return String(d || '');
    }
  };

  const invoiceDateStr = order.tanggal && isNaN(new Date(order.tanggal).getTime())
    ? order.tanggal
    : fmtDate(validInvoiceDate);
  const invoiceDueDateStr = fmtDate(invoiceDueDate);

  const invoiceNo =
    order.nomorDokumen ||
    order.invoiceNomor ||
    (order.nomor?.toUpperCase().startsWith('INV/')
      ? order.nomor
      : `INV/${validInvoiceDate.getFullYear()}/${String(validInvoiceDate.getMonth() + 1).padStart(2, '0')}/${(order.nomor || '0001').slice(-4)}`);

  const invoicePoRef =
    order.nomorPo && order.nomorPo.toLowerCase() !== 'po'
      ? order.nomorPo
      : (order.poNumber && order.poNumber.toLowerCase() !== 'po' ? order.poNumber : (order.poCustomerNomor || '-'));

  const invoiceItems =
    order.items && order.items.length > 0
      ? order.items
      : [{ nama: order.detail || 'Produk Damaco', qty: 1, harga: dpp }];

  return (
    <div className="damaco-modal-backdrop" style={{ zIndex: 120 }} onClick={() => setIsCustomerModalOpen(false)}>
      <div className="damaco-modal-container portal-modal" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header Controls */}
        <div className="portal-modal-topbar">
          <div />
          <div className="portal-topbar-actions">
            <button className="portal-btn-secondary" onClick={handleDownloadPdf} title="Unduh berkas PDF">
              <FiDownload /> Unduh PDF
            </button>
            <button className="portal-btn-secondary" onClick={handlePrint} title="Cetak Dokumen">
              <FiPrinter /> Cetak
            </button>
            <button className="portal-btn-close" onClick={() => setIsCustomerModalOpen(false)} title="Tutup">
              <FiX size={20} />
            </button>
          </div>
        </div>

        {/* Paper Document Container */}
        <div className="portal-document-paper" id="portal-document-paper-print" ref={printAreaRef}>
          {isInvoiceDoc ? (
            /* Tampilan Khusus Invoice Eksekutif Damaco (Presisi Sesuai Preview Tagihan Resmi) */
            <div style={{ fontFamily: 'var(--font-sans, system-ui, sans-serif)', fontSize: 13, color: '#18251F' }}>
              {/* Kop Surat Invoice */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: 16,
                  paddingBottom: 14,
                  borderBottom: '2px solid #286845',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      background: '#286845',
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                      fontWeight: 800,
                      fontSize: 20,
                      flexShrink: 0,
                    }}
                  >
                    D
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 16, color: '#18251F' }}>PT Damaco Teknologi Presisi</div>
                    <div style={{ color: '#64748B', fontSize: 11.5, marginTop: 2 }}>Kawasan Industri Modern Cikarang Blok C-12, Bekasi</div>
                    <div style={{ color: '#64748B', fontSize: 11.5 }}>enterprise@damaco.id | (021) 8990-8800</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 800, fontSize: 20, color: '#286845', letterSpacing: 1.2 }}>INVOICE</div>
                  <div style={{ color: '#64748B', fontSize: 12, marginTop: 2 }}>
                    No: <strong style={{ color: '#18251F' }}>{invoiceNo}</strong>
                  </div>
                  <div style={{ color: '#64748B', fontSize: 11.5, marginTop: 1 }}>Tanggal: {invoiceDateStr}</div>
                  <div style={{ color: '#64748B', fontSize: 11.5, marginTop: 1 }}>
                    Jatuh Tempo: <strong style={{ color: '#DC2626' }}>{invoiceDueDateStr}</strong>
                  </div>
                </div>
              </div>

              {/* Ditagihkan & Pembayaran */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 16 }}>
                {/* Ditagihkan Kepada */}
                <div style={{ background: '#F8FAFC', borderRadius: 8, padding: '10px 14px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: '#286845', letterSpacing: 1, marginBottom: 5 }}>
                    DITAGIHKAN KEPADA:
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 14.5, color: '#18251F' }}>{order.customerNama}</div>
                  <div style={{ color: '#64748B', fontSize: 11.5, marginTop: 2 }}>Up. Divisi Pengadaan & Operasional</div>
                  <div style={{ color: '#64748B', fontSize: 11.5, marginTop: 2 }}>
                    Ref PO: <span style={{ color: '#18251F', fontWeight: 600 }}>{invoicePoRef}</span>
                  </div>
                </div>

                {/* Instruksi Pembayaran */}
                <div style={{ background: '#F0FDF4', borderRadius: 8, padding: '10px 14px', border: '1px solid #BBF7D0' }}>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: '#286845', letterSpacing: 1, marginBottom: 5 }}>
                    INSTRUKSI PEMBAYARAN:
                  </div>
                  <div style={{ fontWeight: 700, color: '#18251F', fontSize: 13 }}>Bank Mandiri (Persero) Tbk</div>
                  <div style={{ color: '#18251F', fontSize: 15, fontWeight: 800, letterSpacing: 0.5, marginTop: 2 }}>
                    123-00-9988776-5
                  </div>
                  <div style={{ color: '#64748B', fontSize: 11.5, marginTop: 2 }}>a/n PT Damaco Teknologi Presisi</div>
                </div>
              </div>

              {/* Tabel Item */}
              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, fontSize: 12.5 }}>
                <thead>
                  <tr style={{ background: '#286845', color: '#fff' }}>
                    <th style={{ padding: '8px 10px', textAlign: 'center', width: 34, borderRadius: '6px 0 0 0' }}>No</th>
                    <th style={{ padding: '8px 12px', textAlign: 'left' }}>Deskripsi</th>
                    <th style={{ padding: '8px 10px', textAlign: 'center', width: 50 }}>Qty</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right', width: 140 }}>Harga Satuan</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right', borderRadius: '0 6px 0 0', width: 150 }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceItems.map((item, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #E2E8F0', background: i % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                      <td style={{ padding: '9px 10px', textAlign: 'center', color: '#64748B' }}>{i + 1}</td>
                      <td style={{ padding: '9px 12px' }}>
                        <div style={{ fontWeight: 700, color: '#18251F' }}>{item.nama || item.name || order.detail}</div>
                        <div style={{ fontSize: 10.5, color: '#64748B', marginTop: 2 }}>
                          Garansi Resmi Damaco Enterprise 2 Tahun + Support Teknis 24/7
                        </div>
                      </td>
                      <td style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 600 }}>{item.qty || 1}</td>
                      <td style={{ padding: '9px 12px', textAlign: 'right' }}>
                        Rp {(item.harga || dpp).toLocaleString('id-ID')}
                      </td>
                      <td style={{ padding: '9px 12px', textAlign: 'right', fontWeight: 700, color: '#18251F' }}>
                        Rp {((item.harga || dpp) * (item.qty || 1)).toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
                <div style={{ width: 250, fontSize: 12.5 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #E2E8F0' }}>
                    <span style={{ color: '#64748B' }}>Subtotal (DPP)</span>
                    <span style={{ fontWeight: 600, color: '#18251F' }}>Rp {dpp.toLocaleString('id-ID')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #E2E8F0' }}>
                    <span style={{ color: '#64748B' }}>PPN 11%</span>
                    <span style={{ fontWeight: 600, color: '#18251F' }}>Rp {pphOrPpn.toLocaleString('id-ID')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', fontWeight: 800, fontSize: 15, color: '#286845' }}>
                    <span>Grand Total</span>
                    <span>Rp {order.total.toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>

              {/* Warning Notice Box */}
              <div
                style={{
                  padding: '10px 14px',
                  background: '#FFF7ED',
                  borderRadius: 6,
                  border: '1px solid #FED7AA',
                  fontSize: 11.5,
                  color: '#92400E',
                  lineHeight: 1.5,
                }}
              >
                ⚠ Mohon cantumkan nomor referensi <strong style={{ color: '#7C2D12' }}>{invoiceNo}</strong> pada berita transfer. Faktur Pajak Elektronik akan diterbitkan setelah pembayaran diterima.
              </div>
            </div>
          ) : isBuktiPembayaranDoc ? (
            /* Tampilan Khusus Lembar Verifikasi Bukti Transfer Pembayaran */
            <div style={{ fontFamily: 'var(--font-sans, system-ui, sans-serif)', fontSize: 13, color: '#18251F' }}>
              {/* Kop Surat Dokumen */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: 16,
                  paddingBottom: 14,
                  borderBottom: '2px solid #286845',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      background: '#286845',
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                      fontWeight: 800,
                      fontSize: 20,
                      flexShrink: 0,
                    }}
                  >
                    D
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 16, color: '#18251F' }}>PT Damaco Teknologi Presisi</div>
                    <div style={{ color: '#64748B', fontSize: 11.5, marginTop: 2 }}>Kawasan Industri Modern Cikarang Blok C-12, Bekasi</div>
                    <div style={{ color: '#64748B', fontSize: 11.5 }}>Divisi Keuangan & Perbendaharaan • enterprise@damaco.id</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 800, fontSize: 17, color: '#286845', letterSpacing: 0.8 }}>
                    BUKTI TRANSFER PEMBAYARAN
                  </div>
                  <div style={{ color: '#64748B', fontSize: 12, marginTop: 2 }}>
                    No. Dokumen: <strong style={{ color: '#18251F' }}>{order.nomorDokumen || order.nomorReferensiTransfer || `TRF/${order.nomor?.slice(3) || '0001'}`}</strong>
                  </div>
                  <div style={{ color: '#64748B', fontSize: 11.5, marginTop: 1 }}>
                    Pesanan: <strong>{order.nomor}</strong>
                  </div>
                  <div style={{ marginTop: 4 }}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '3px 10px',
                        borderRadius: 20,
                        background: (order.actionGroup === 'tandai_lunas' && order.status !== 'siap_dikirim') ? '#FEF3C7' : '#DCFCE7',
                        color: (order.actionGroup === 'tandai_lunas' && order.status !== 'siap_dikirim') ? '#92400E' : '#166534',
                        border: `1px solid ${(order.actionGroup === 'tandai_lunas' && order.status !== 'siap_dikirim') ? '#FDE68A' : '#BBF7D0'}`,
                      }}
                    >
                      {(order.actionGroup === 'tandai_lunas' && order.status !== 'siap_dikirim') ? '⏳ MENUNGGU VERIFIKASI' : '✓ DIVERIFIKASI LUNAS'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Rincian Pengirim & Penerima */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div style={{ background: '#F8FAFC', borderRadius: 8, padding: '12px 14px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: '#286845', letterSpacing: 1, marginBottom: 6 }}>
                    DITRANSFER OLEH (CUSTOMER):
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 14.5, color: '#18251F' }}>{order.namaPengirim || order.customerNama}</div>
                  <div style={{ color: '#64748B', fontSize: 12, marginTop: 2 }}>
                    Bank Pengirim: <strong style={{ color: '#1E293B' }}>{order.bankPengirim || 'Bank Mandiri'}</strong>
                  </div>
                  <div style={{ color: '#64748B', fontSize: 12, marginTop: 2 }}>
                    No. Referensi: <strong style={{ color: '#1E293B' }}>{order.nomorReferensiTransfer || '-'}</strong>
                  </div>
                  <div style={{ color: '#64748B', fontSize: 12, marginTop: 2 }}>
                    Nama File Bukti: <strong style={{ color: '#286845' }}>{order.proofFileName || 'Bukti_Transfer.jpg'}</strong>
                  </div>
                  {order.catatanBukti && (
                    <div style={{ marginTop: 6, fontSize: 11.5, color: '#475569', background: '#fff', padding: '6px 8px', borderRadius: 4, border: '1px solid #E2E8F0' }}>
                      Catatan Customer: <em>"{order.catatanBukti}"</em>
                    </div>
                  )}
                </div>

                <div style={{ background: '#F0FDF4', borderRadius: 8, padding: '12px 14px', border: '1px solid #BBF7D0' }}>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: '#286845', letterSpacing: 1, marginBottom: 6 }}>
                    REKENING TUJUAN DAMACO:
                  </div>
                  <div style={{ fontWeight: 700, color: '#18251F', fontSize: 13 }}>Bank Mandiri (Persero) Tbk</div>
                  <div style={{ color: '#18251F', fontSize: 15, fontWeight: 800, letterSpacing: 0.5, marginTop: 2 }}>
                    123-00-9988776-5
                  </div>
                  <div style={{ color: '#64748B', fontSize: 11.5, marginTop: 2 }}>a/n PT Damaco Teknologi Presisi</div>
                  <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px dashed #86EFAC' }}>
                    <span style={{ fontSize: 12, color: '#166534', fontWeight: 600 }}>Total Nominal Ditransfer:</span>
                    <strong style={{ fontSize: 16, color: '#286845' }}>Rp {(order.total || 0).toLocaleString('id-ID')}</strong>
                  </div>
                </div>
              </div>

              {/* Lampiran Dokumen Bukti Transfer (Pratinjau Dokumen Fisik/Asli) */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    Lampiran Berkas Bukti yang Dikirim Customer:
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      onClick={handleDownloadAttachedProof}
                      style={{
                        background: '#286845',
                        color: '#fff',
                        border: 'none',
                        padding: '6px 14px',
                        borderRadius: 6,
                        cursor: 'pointer',
                        fontSize: 12,
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                      title="Unduh berkas dokumen bukti pembayaran yang dikirim customer"
                    >
                      <FiDownload size={13} /> Unduh Berkas ({order.proofFileName || 'Bukti_Transfer.pdf'})
                    </button>
                    {order.proofFileUrl && (
                      <a
                        href={order.proofFileUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{ fontSize: 12, color: '#286845', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4, textDecoration: 'none', background: '#F1F5F9', padding: '6px 12px', borderRadius: 6, border: '1px solid #CBD5E1' }}
                      >
                        <FiExternalLink size={12} /> Buka Tab Baru ↗
                      </a>
                    )}
                  </div>
                </div>

                {order.proofFileUrl ? (
                  (order.proofFileType === 'application/pdf' || (order.proofFileName || '').toLowerCase().endsWith('.pdf') || order.proofFileUrl.startsWith('data:application/pdf')) ? (
                    <div style={{ border: '1px solid #CBD5E1', borderRadius: 8, overflow: 'hidden', background: '#F8FAFC' }}>
                      <iframe
                        src={order.proofFileUrl}
                        title="Berkas PDF Bukti Transfer"
                        style={{ width: '100%', height: 500, border: 'none', background: '#fff' }}
                      />
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', background: '#F8FAFC', padding: 16, borderRadius: 8, border: '1px solid #E2E8F0' }}>
                      <img
                        src={order.proofFileUrl}
                        alt="Bukti Transfer Pembayaran"
                        style={{ maxWidth: '100%', maxHeight: 440, borderRadius: 6, objectFit: 'contain', background: '#fff' }}
                      />
                    </div>
                  )
                ) : (
                  /* Dokumen Bukti Transaksi Resmi Mandiri Cash Management / Struk Transfer */
                  <div style={{ background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: 8, padding: '20px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                    {/* Header Struk Transfer */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #0F766E', paddingBottom: 12, marginBottom: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ background: '#0F766E', color: '#fff', fontWeight: 800, padding: '5px 12px', borderRadius: 6, fontSize: 13, letterSpacing: 1 }}>
                          BANK MANDIRI
                        </div>
                        <div>
                          <strong style={{ fontSize: 14, color: '#0F172A' }}>BUKTI TRANSAKSI TRANSFER DANA ELEKTRONIK</strong>
                          <div style={{ fontSize: 11, color: '#64748B' }}>Mandiri Cash Management (MCM) / Internet Banking Corporate</div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ background: '#DCFCE7', color: '#166534', fontWeight: 700, padding: '3px 12px', borderRadius: 12, fontSize: 11.5, border: '1px solid #BBF7D0' }}>
                          ✓ TRANSAKSI SUKSES
                        </span>
                        <div style={{ fontSize: 11, color: '#64748B', marginTop: 3 }}>
                          {order.proofUploadedAt ? new Date(order.proofUploadedAt).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '19 Nov 2026, 08:45 WIB'}
                        </div>
                      </div>
                    </div>

                    {/* Grid Detail Transaksi */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 24px', fontSize: 12.5, color: '#334155', marginBottom: 16 }}>
                      <div>
                        <span style={{ color: '#64748B', fontSize: 11, display: 'block', marginBottom: 2 }}>Nomor Referensi Transaksi:</span>
                        <strong style={{ color: '#0F172A', fontSize: 13.5 }}>{order.nomorReferensiTransfer || `TRF-MDR-${order.nomor?.replace(/[^0-9]/g, '') || '20261119'}-9921`}</strong>
                      </div>
                      <div>
                        <span style={{ color: '#64748B', fontSize: 11, display: 'block', marginBottom: 2 }}>Nomor Invoice Tagihan:</span>
                        <strong style={{ color: '#0F172A', fontSize: 13.5 }}>{order.invoiceNomor || `INV/${order.nomor?.slice(3) || '2026/0001'}`}</strong>
                      </div>
                      <div>
                        <span style={{ color: '#64748B', fontSize: 11, display: 'block', marginBottom: 2 }}>Rekening Sumber (Customer):</span>
                        <strong style={{ color: '#1E293B' }}>{order.bankPengirim || 'Bank Mandiri'} - a/n {order.namaPengirim || order.customerNama}</strong>
                      </div>
                      <div>
                        <span style={{ color: '#64748B', fontSize: 11, display: 'block', marginBottom: 2 }}>Rekening Tujuan (Damaco):</span>
                        <strong style={{ color: '#1E293B' }}>Bank Mandiri 123-00-9988776-5 a/n PT Damaco Teknologi Presisi</strong>
                      </div>
                      <div>
                        <span style={{ color: '#64748B', fontSize: 11, display: 'block', marginBottom: 2 }}>Jumlah Dana Ditransfer:</span>
                        <strong style={{ fontSize: 16, color: '#15803D' }}>Rp {(order.total || 0).toLocaleString('id-ID')}</strong>
                        <span style={{ fontSize: 11, color: '#64748B', marginLeft: 6 }}>(Lunas 100%)</span>
                      </div>
                      <div>
                        <span style={{ color: '#64748B', fontSize: 11, display: 'block', marginBottom: 2 }}>Nama Dokumen Lampiran:</span>
                        <strong style={{ color: '#0F766E' }}>📄 {order.proofFileName || 'PENAWARAN_HARGA_QT-2026-11-0041.pdf'}</strong>
                      </div>
                    </div>

                    {/* Bottom Info & Unduh Action Bar */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F8FAFC', padding: '10px 14px', borderRadius: 6, border: '1px solid #E2E8F0' }}>
                      <div style={{ fontSize: 12, color: '#475569', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <FiCheckCircle color="#16A34A" size={15} />
                        Dokumen bukti pembayaran telah terverifikasi sistem dan dapat diunduh langsung.
                      </div>
                      <button
                        type="button"
                        onClick={handleDownloadAttachedProof}
                        style={{
                          background: '#286845',
                          color: '#fff',
                          border: 'none',
                          padding: '7px 16px',
                          borderRadius: 6,
                          cursor: 'pointer',
                          fontSize: 12.5,
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <FiDownload size={14} /> Unduh Berkas Bukti ({order.proofFileName || 'Bukti_Transfer.pdf'})
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Status Validasi Finance */}
              <div
                style={{
                  padding: '12px 14px',
                  background: '#F8FAFC',
                  borderRadius: 6,
                  border: '1px solid #E2E8F0',
                  fontSize: 12,
                  color: '#475569',
                  lineHeight: 1.6,
                }}
              >
                <div><strong>Verifikasi Keabsahan Transaksi:</strong></div>
                <div>{order.catatanPelunasan || order.catatan || 'Dana transfer telah disesuaikan dan siap diverifikasi dengan mutasi rekening koran Bank Mandiri PT Damaco Teknologi Presisi.'}</div>
              </div>
            </div>
          ) : (
            <>
              {/* Waiting Quotation Alert Banner */}
              {docInfo.isWaitingQuotation && (
                <div
                  style={{
                    background: '#FFFBEB',
                    border: '1px solid #FDE68A',
                    borderRadius: '8px',
                    padding: '12px 16px',
                    marginBottom: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    color: '#92400E',
                    fontSize: '13px',
                  }}
                >
                  <FiAlertCircle size={22} color="#D97706" style={{ flexShrink: 0 }} />
                  <div>
                    <strong>Surat Penawaran Resmi Belum Diterbitkan</strong>
                    <div style={{ marginTop: 2, color: '#B45309', fontSize: 12 }}>
                      Dokumen ini merupakan rekapan rincian permintaan penawaran (RFQ) yang diajukan customer. Surat Penawaran Harga resmi beserta nomor penawaran Damaco akan diterbitkan setelah Admin menerima dan memverifikasi permintaan ini.
                    </div>
                  </div>
                </div>
              )}

              {/* Document Header */}
              <div className="doc-header">
                <div>
                  <DamacoLogo size="large" />
                  <p className="doc-company-sub">PT Damaco Teknologi Presisi</p>
                  <p className="doc-company-address">
                    Kawasan Industri Modern Cikarang Blok C-12, Bekasi, Jawa Barat<br />
                    Email: enterprise@damaco.id | Telp: (021) 8990-8800
                  </p>
                </div>
                <div className="doc-quote-meta">
                  <h2 className="doc-title">{docInfo.headerTitle}</h2>
                  <table className="doc-meta-table">
                    <tbody>
                      <tr>
                        <td>No. Dokumen:</td>
                        <td><strong>{order.nomorDokumen || order.nomor}</strong></td>
                      </tr>
                      <tr>
                        <td>Tanggal:</td>
                        <td>{order.tanggal}</td>
                      </tr>
                      <tr>
                        <td>{docInfo.validityLabel}</td>
                        <td>{docInfo.validityValue}</td>
                      </tr>
                      <tr>
                        <td>Status:</td>
                        <td>
                          <span
                            className="doc-status-badge"
                            style={{
                              background: docInfo.statusTheme === 'waiting'
                                ? '#FEF3C7'
                                : docInfo.statusTheme === 'approved'
                                ? '#DCFCE7'
                                : undefined,
                              color: docInfo.statusTheme === 'waiting'
                                ? '#92400E'
                                : docInfo.statusTheme === 'approved'
                                ? '#166534'
                                : undefined,
                              borderColor: docInfo.statusTheme === 'waiting'
                                ? '#FDE68A'
                                : docInfo.statusTheme === 'approved'
                                ? '#BBF7D0'
                                : undefined,
                            }}
                          >
                            {docInfo.statusDisplay || order.statusLabel}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="doc-divider" />

              {/* Customer & Billing Info */}
              <div className="doc-customer-section">
                <div className="customer-info-box">
                  <span className="section-label">DITUJUKAN KEPADA:</span>
                  <h3 className="customer-company-name">{order.customerNama}</h3>
                  <p className="customer-person">Up. Divisi Pengadaan & Operasional</p>
                  <p className="customer-address">
                    {order.alamatPengiriman || order.alamat || 'Wilayah Operasional Indonesia | Kontak Resmi Terdaftar'}
                  </p>
                </div>
                <div className="customer-info-box">
                  <span className="section-label">METODE PENGIRIMAN:</span>
                  <p className="delivery-spec">{order.metodePengiriman || 'Damaco Direct Secure Courier + Asuransi Transit Penuh'}</p>
                  <p className="delivery-notes">{order.catatanPenawaran || order.catatanCustomer || 'Unit lolos uji kalibrasi pra-pengiriman standard ISO 9001:2015.'}</p>
                </div>
              </div>

              {/* Itemized Table */}
              <table className="doc-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px' }}>No</th>
                    <th>Deskripsi Produk & Layanan</th>
                    <th style={{ textAlign: 'center', width: '90px' }}>Qty</th>
                    <th style={{ textAlign: 'right', width: '160px' }}>Harga Satuan</th>
                    <th style={{ textAlign: 'right', width: '160px' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items && order.items.length > 0 ? (
                    order.items.map((it, idx) => (
                      <tr key={idx}>
                        <td>{idx + 1}</td>
                        <td>
                          <div className="item-title">{it.nama}</div>
                          <div className="item-sub">Garansi Resmi Damaco Enterprise 2 Tahun + Support Teknis 24/7</div>
                        </td>
                        <td style={{ textAlign: 'center' }}>{it.qty}</td>
                        <td style={{ textAlign: 'right' }}>Rp {it.harga.toLocaleString('id-ID')}</td>
                        <td style={{ textAlign: 'right', fontWeight: 600 }}>Rp {(it.qty * it.harga).toLocaleString('id-ID')}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td>1</td>
                      <td>{order.detail}</td>
                      <td style={{ textAlign: 'center' }}>1</td>
                      <td style={{ textAlign: 'right' }}>Rp {order.total.toLocaleString('id-ID')}</td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>Rp {order.total.toLocaleString('id-ID')}</td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Summary / Calculation Box */}
              <div className="doc-summary-grid">
                <div className="payment-bank-info">
                  <span className="section-label">INSTRUKSI PEMBAYARAN TRANSFER:</span>
                  <div className="bank-card">
                    <div>Bank: <strong>Bank Mandiri (Persero) Tbk</strong></div>
                    <div>No. Rekening: <strong>123-00-9988776-5</strong></div>
                    <div>Atas Nama: <strong>PT Damaco Teknologi Presisi</strong></div>
                  </div>
                  <p style={{ fontSize: 11, color: '#64748B', marginTop: 8 }}>
                    *{docInfo.refText}
                  </p>
                </div>

                <div className="totals-calculation">
                  <div className="calc-row">
                    <span>Subtotal Barang (DPP):</span>
                    <span>Rp {subtotalBeforeTax.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="calc-row">
                    <span>PPN 11%:</span>
                    <span>Rp {pphOrPpn.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="calc-row total-highlight">
                    <span>Grand Total:</span>
                    <span className="grand-total-amount">Rp {order.total.toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>

              {/* Footer Signatures */}
              <div className="doc-signatures">
                <div className="sig-box">
                  <p className="sig-label">
                    {docInfo.isWaitingQuotation
                      ? 'Verifikator Damaco,'
                      : docInfo.headerTitle.includes('PURCHASE ORDER') || docInfo.headerTitle.includes('PO')
                      ? 'Diterbitkan Oleh,'
                      : 'Disiapkan Oleh,'}
                  </p>
                  <div className="sig-line">
                    <span className="sig-name">
                      {docInfo.isWaitingQuotation ? '(Menunggu Persetujuan Admin)' : 'Admin Damaco'}
                    </span>
                    <span className="sig-role">Commercial Operations Lead</span>
                  </div>
                </div>
                <div className="sig-box">
                  <p className="sig-label">
                    {docInfo.isWaitingQuotation
                      ? 'Diajukan Oleh Customer,'
                      : docInfo.headerTitle.includes('PURCHASE ORDER') || docInfo.headerTitle.includes('PO')
                      ? 'Diterima & Disetujui Customer,'
                      : 'Disetujui Oleh Customer,'}
                  </p>
                  <div className="sig-line">
                    <span className="sig-name">{order.customerNama}</span>
                    <span className="sig-role">
                      {docInfo.isWaitingQuotation ? 'PIC Pengadaan Customer' : 'Tanda Tangan & Cap Perusahaan'}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerPortalModal;

