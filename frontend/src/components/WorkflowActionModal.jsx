import React, { useState, useEffect } from 'react';
import {
  FiX,
  FiCheck,
  FiFileText,
  FiBriefcase,
  FiDollarSign,
  FiPrinter,
  FiTruck,
  FiCheckCircle,
  FiAlertCircle,
  FiEye,
  FiExternalLink,
  FiDownload,
} from 'react-icons/fi';
import { useDamaco } from '../context/DamacoContext';

const WorkflowActionModal = () => {
  const {
    modalActionOrder,
    setModalActionOrder,
    activeActionModalType,
    setActiveActionModalType,
    handleTerbitkanPenawaran,
    handleInputPO,
    handleUrusDealer,
    handleBuatInvoice,
    handleTandaiLunas,
    handleKirimBarang,
    handleTutupTransaksi,
    openCustomerView,
    openProofPreview,
    downloadProofFile,
    openReceiptProofPreview,
    downloadReceiptProofFile,
  } = useDamaco();

  const [poNumber, setPoNumber] = useState('');
  const [poDamacoNomor, setPoDamacoNomor] = useState('');
  const [dealerNote, setDealerNote] = useState('Damaco Authorized Partner Hub Jakarta (Unit Alokasi Ready)');

  // Form input penerbitan penawaran
  const [masaBerlaku, setMasaBerlaku] = useState('14 Hari Kerja');
  const [metodePengiriman, setMetodePengiriman] = useState('Damaco Direct Secure Courier + Asuransi Transit Penuh');
  const [syaratPembayaran, setSyaratPembayaran] = useState('Transfer Bank Mandiri (100% Full Payment sebelum kirim)');
  const [catatanPenawaran, setCatatanPenawaran] = useState('Unit lolos uji kalibrasi pra-pengiriman standard ISO 9001:2015.');

  // Form input verifikasi pelunasan
  const [tanggalVerifikasi, setTanggalVerifikasi] = useState(new Date().toISOString().split('T')[0]);
  const [catatanFinance, setCatatanFinance] = useState('');
  const [isConfirmedMatch, setIsConfirmedMatch] = useState(true);
  const [isConfirmedReceiptMatch, setIsConfirmedReceiptMatch] = useState(true);

  // Form input pengiriman barang
  const [ekspedisiTipe, setEkspedisiTipe] = useState('Damaco Direct Secure Fleet');
  const [driverInfo, setDriverInfo] = useState('Driver: Bpk. Joko - 0812-9988-1122');
  const [nomorResiKirim, setNomorResiKirim] = useState('');
  const [alamatTujuanKirim, setAlamatTujuanKirim] = useState('');
  const [catatanKirim, setCatatanKirim] = useState('Unit drone & baterai terkalibrasi, paking kayu berlapis busa presisi dan asuransi transit penuh.');

  useEffect(() => {
    if (modalActionOrder) {
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      setPoNumber(`PO/${new Date().getFullYear()}/${modalActionOrder.customerNama.slice(0, 3).toUpperCase()}/${randomSuffix}`);
      setPoDamacoNomor(modalActionOrder.poDamacoNomor || `PO/DMC/${modalActionOrder.nomor?.slice(3) || '2026/0001'}`);

      const todayStr = `${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}`;
      const GUDANG_CIKARANG_LOC = 'Gudang Pusat PT Damaco Teknologi Presisi, Kawasan Industri Modern Cikarang Blok C-12, Bekasi, Jawa Barat (Titik Pengambilan Langsung oleh Customer)';
      
      const requestedMethod = modalActionOrder.metodePengiriman || '';
      const isInitiallyAmbilMandiri = requestedMethod.toLowerCase().includes('ambil mandiri') || requestedMethod.toLowerCase().includes('cikarang') || (modalActionOrder.ekspedisi || '').toLowerCase().includes('ambil mandiri');

      setNomorResiKirim(
        modalActionOrder.noResi || modalActionOrder.resi || (isInitiallyAmbilMandiri ? `BAST-PKP-${todayStr}-${randomSuffix}` : `DMC-EXP-${todayStr}-${randomSuffix}`)
      );
      
      if (isInitiallyAmbilMandiri) {
        setAlamatTujuanKirim(
          modalActionOrder.alamatPengiriman && modalActionOrder.alamatPengiriman.includes('Cikarang')
            ? modalActionOrder.alamatPengiriman
            : GUDANG_CIKARANG_LOC
        );
      } else {
        setAlamatTujuanKirim(modalActionOrder.alamatPengiriman || modalActionOrder.alamat || '');
      }

      setMasaBerlaku(modalActionOrder.masaBerlaku || '14 Hari Kerja');
      setMetodePengiriman(modalActionOrder.metodePengiriman || 'Damaco Direct Secure Courier');

      const rawOrderNote = modalActionOrder.catatanCustomer !== undefined
        ? modalActionOrder.catatanCustomer
        : (modalActionOrder.catatan && !modalActionOrder.catatan.includes('Kebutuhan segera') && !modalActionOrder.catatan.startsWith('Permintaan via') ? modalActionOrder.catatan : '');
      const initialCatatanPenawaran = modalActionOrder.catatanPenawaran !== undefined && modalActionOrder.catatanPenawaran !== null
        ? (modalActionOrder.catatanPenawaran.includes('Kebutuhan segera') ? '' : modalActionOrder.catatanPenawaran)
        : rawOrderNote;
      setCatatanPenawaran(initialCatatanPenawaran || '');

      setTanggalVerifikasi(new Date().toISOString().split('T')[0]);
      setIsConfirmedReceiptMatch(true);
      setCatatanFinance(
        modalActionOrder.paymentProofUploaded
          ? `Dana telah diverifikasi masuk via mutasi Bank Mandiri. Pembayaran sesuai bukti transfer (${modalActionOrder.proofFileName || 'Bukti_Transfer.jpg'}). Kwitansi & Faktur Pajak resmi diterbitkan.`
          : `Dana sebesar Rp ${(modalActionOrder.total || 0).toLocaleString('id-ID')} telah diverifikasi masuk via mutasi rekening koran Bank Mandiri PT Damaco. Pembayaran Lunas 100%.`
      );
      setIsConfirmedMatch(true);

      if (modalActionOrder.ekspedisi) {
        const match = modalActionOrder.ekspedisi.match(/^(.*?)(?:\s*\((.*?)\))?$/);
        if (match && match[2]) {
          setEkspedisiTipe(match[1].trim());
          setDriverInfo(match[2].trim());
        } else {
          setEkspedisiTipe(modalActionOrder.ekspedisi);
          setDriverInfo('');
        }
      } else {
        if (isInitiallyAmbilMandiri) {
          setEkspedisiTipe('Ambil Mandiri di Gudang Cikarang');
          setDriverInfo('Diambil PIC Customer (Membawa BAST)');
        } else if (requestedMethod.toLowerCase().includes('kargo udara') || requestedMethod.toLowerCase().includes('garuda') || requestedMethod.toLowerCase().includes('luar pulau')) {
          setEkspedisiTipe('Garuda Indonesia Cargo');
          setDriverInfo('Kargo Udara Flight Prioritas');
        } else if (requestedMethod.toLowerCase().includes('jne') || requestedMethod.toLowerCase().includes('jtr')) {
          setEkspedisiTipe('JNE Trucking (JTR)');
          setDriverInfo('Layanan Kargo Darat Khusus Elektronik');
        } else {
          setEkspedisiTipe('Damaco Direct Secure Fleet');
          setDriverInfo('Driver: Bpk. Joko - 0812-9988-1122');
        }
      }
      setCatatanKirim(modalActionOrder.catatanPengiriman || 'Unit drone & kelengkapan terkalibrasi, paking kayu dengan segel utuh dan asuransi transit.');
    }
  }, [modalActionOrder]);

  if (!activeActionModalType || !modalActionOrder) return null;

  const handleClose = () => {
    setActiveActionModalType(null);
    setModalActionOrder(null);
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    if (activeActionModalType === 'terbitkan_penawaran') {
      handleTerbitkanPenawaran(modalActionOrder.id, {
        nomorPenawaran: modalActionOrder.nomor,
        masaBerlaku,
        metodePengiriman,
        syaratPembayaran,
        catatan: catatanPenawaran,
      });
      setActiveActionModalType(null);
    } else if (activeActionModalType === 'input_po') {
      handleInputPO(modalActionOrder.id, poNumber);
    } else if (activeActionModalType === 'urus_dealer') {
      handleUrusDealer(modalActionOrder.id, dealerNote, poDamacoNomor);
    } else if (activeActionModalType === 'buat_invoice') {
      handleBuatInvoice(modalActionOrder.id);
      setActiveActionModalType(null);
    } else if (activeActionModalType === 'kirim_barang') {
      const finalEkspedisi = `${ekspedisiTipe}${driverInfo ? ` (${driverInfo})` : ''}`;
      handleKirimBarang(modalActionOrder.id, finalEkspedisi, nomorResiKirim, alamatTujuanKirim, catatanKirim);
      setActiveActionModalType(null);
    } else if (activeActionModalType === 'verifikasi_pembayaran') {
      if (!isConfirmedMatch) {
        alert('Harap centang konfirmasi bahwa dana telah masuk sesuai mutasi rekening.');
        return;
      }
      handleTandaiLunas(modalActionOrder.id, {
        paidAt: tanggalVerifikasi,
        catatanVerifikasi: catatanFinance,
      });
      setActiveActionModalType(null);
    } else if (activeActionModalType === 'verifikasi_penerimaan') {
      if (!isConfirmedReceiptMatch) {
        alert('Harap centang konfirmasi bahwa bukti barang diterima telah diverifikasi.');
        return;
      }
      handleTutupTransaksi(modalActionOrder.id, {
        verifiedDate: tanggalVerifikasi,
      });
      setActiveActionModalType(null);
    }
    setModalActionOrder(null);
  };

  return (
    <div className="damaco-modal-backdrop" onClick={handleClose}>
      <div className="damaco-modal-container form-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: activeActionModalType === 'buat_invoice' ? 660 : (activeActionModalType === 'verifikasi_pembayaran' || activeActionModalType === 'verifikasi_penerimaan') ? 580 : 520 }}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <div className="modal-badge-icon" style={{ background: '#E8F5E9', color: '#286845' }}>
              {activeActionModalType === 'terbitkan_penawaran' && <FiFileText />}
              {activeActionModalType === 'input_po' && <FiFileText />}
              {activeActionModalType === 'urus_dealer' && <FiBriefcase />}
              {activeActionModalType === 'buat_invoice' && <FiDollarSign />}
              {activeActionModalType === 'kirim_barang' && <FiTruck />}
              {activeActionModalType === 'verifikasi_pembayaran' && <FiCheckCircle />}
              {activeActionModalType === 'verifikasi_penerimaan' && <FiCheckCircle />}
            </div>
            <div>
              <h2 className="modal-title font-serif">
                {activeActionModalType === 'terbitkan_penawaran' && 'Terbitkan Surat Penawaran Resmi'}
                {activeActionModalType === 'input_po' && 'Input Purchase Order (PO)'}
                {activeActionModalType === 'urus_dealer' && 'Koordinasi & Urus Dealer'}
                {activeActionModalType === 'buat_invoice' && 'Penerbitan Invoice Tagihan'}
                {activeActionModalType === 'kirim_barang' && 'Jadwalkan Pengiriman & Logistik'}
                {activeActionModalType === 'verifikasi_pembayaran' && 'Verifikasi & Konfirmasi Pelunasan'}
                {activeActionModalType === 'verifikasi_penerimaan' && 'Verifikasi Bukti Barang Diterima'}
              </h2>
              <p className="modal-subtitle">{modalActionOrder.nomor} — {modalActionOrder.customerNama}</p>
            </div>
          </div>
          <button className="portal-btn-close" onClick={handleClose}>
            <FiX size={20} />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="modal-body">
          {activeActionModalType === 'terbitkan_penawaran' && (
            <>
              <div className="form-section">
                <label className="damaco-label">Nomor Dokumen Penawaran</label>
                <input
                  type="text"
                  disabled
                  className="damaco-input"
                  value={modalActionOrder.nomor}
                  style={{ background: '#F1F5F9', color: '#64748B' }}
                />
              </div>

              <div className="form-grid-2">
                <div className="form-section">
                  <label className="damaco-label">Masa Berlaku Penawaran *</label>
                  <select
                    className="damaco-input select-styled"
                    value={masaBerlaku}
                    onChange={(e) => setMasaBerlaku(e.target.value)}
                    required
                  >
                    <option value="7 Hari Kerja">7 Hari Kerja</option>
                    <option value="14 Hari Kerja">14 Hari Kerja</option>
                    <option value="30 Hari Kalender">30 Hari Kalender</option>
                  </select>
                </div>
                <div className="form-section">
                  <label className="damaco-label">Metode Pengiriman *</label>
                  <select
                    className="damaco-input select-styled"
                    value={metodePengiriman}
                    onChange={(e) => setMetodePengiriman(e.target.value)}
                    required
                  >
                    <option value="Damaco Direct Secure Courier">Damaco Direct Secure Courier</option>
                    <option value="Ambil Mandiri (Gudang Cikarang)">Ambil Mandiri (Gudang Cikarang)</option>
                    <option value="Kargo Udara (Luar Pulau)">Kargo Udara (Luar Pulau)</option>
                    <option value="JNE Trucking (JTR)">JNE Trucking (JTR)</option>
                  </select>
                  {modalActionOrder.metodePengiriman && (
                    <small style={{ color: '#286845', fontSize: 11.5, marginTop: 4, display: 'block' }}>
                      Pilihan customer saat permohonan: <strong>{modalActionOrder.metodePengiriman}</strong>
                    </small>
                  )}
                </div>
              </div>

              <div className="form-section">
                <label className="damaco-label">Syarat & Ketentuan Pembayaran *</label>
                <input
                  type="text"
                  required
                  className="damaco-input"
                  value={syaratPembayaran}
                  onChange={(e) => setSyaratPembayaran(e.target.value)}
                  placeholder="Contoh: Transfer Bank Mandiri (100% Full Payment sebelum kirim)"
                />
              </div>

              <div className="form-section">
                <label className="damaco-label">Catatan Tambahan Penawaran</label>
                <textarea
                  className="damaco-input"
                  rows={2}
                  value={catatanPenawaran}
                  onChange={(e) => setCatatanPenawaran(e.target.value)}
                  placeholder="Opsional: Catatan garansi, ketersediaan unit, atau ketentuan teknis..."
                />
                {(modalActionOrder.catatanCustomer && !modalActionOrder.catatanCustomer.includes('Kebutuhan segera')) ? (
                  <small style={{ color: '#286845', fontSize: 11.5, marginTop: 4, display: 'block' }}>
                    Catatan dari customer: <em>"{modalActionOrder.catatanCustomer}"</em>
                  </small>
                ) : (
                  <small style={{ color: '#94A3B8', fontSize: 11.5, marginTop: 4, display: 'block' }}>
                    Customer tidak menyertakan catatan khusus saat pengajuan.
                  </small>
                )}
              </div>

              <div className="form-section">
                <label className="damaco-label">Ringkasan Nilai Penawaran</label>
                <div style={{ background: '#FAF8F5', padding: 12, borderRadius: 8, fontSize: 13, border: '1px solid #EBE7DF' }}>
                  <div>Total Nilai: <strong style={{ color: '#286845' }}>Rp {modalActionOrder.total?.toLocaleString('id-ID')}</strong></div>
                  <div style={{ color: '#64748B', marginTop: 4 }}>Produk: {modalActionOrder.detail}</div>
                </div>
              </div>
            </>
          )}
          {activeActionModalType === 'input_po' && (
            <>
              <div className="form-section">
                <label className="damaco-label">Nomor PO Resmi Customer *</label>
                <input
                  type="text"
                  required
                  className="damaco-input"
                  value={poNumber}
                  onChange={(e) => setPoNumber(e.target.value)}
                  placeholder="Contoh: PO/2026/NG/4912"
                />
              </div>
              <div className="form-section">
                <label className="damaco-label">Rincian Dokumen PO</label>
                <div style={{ background: '#FAF8F5', padding: 12, borderRadius: 8, fontSize: 13, border: '1px solid #EBE7DF' }}>
                  <div>Nilai Disepakati: <strong>Rp {modalActionOrder.total.toLocaleString('id-ID')}</strong></div>
                  <div style={{ color: '#64748B', marginTop: 4 }}>Produk: {modalActionOrder.detail}</div>
                </div>
              </div>
            </>
          )}

          {activeActionModalType === 'urus_dealer' && (
            <>
              <div className="form-section">
                <label className="damaco-label">Nomor PO Damaco ke Dealer Resmi *</label>
                <input
                  type="text"
                  required
                  className="damaco-input"
                  value={poDamacoNomor}
                  onChange={(e) => setPoDamacoNomor(e.target.value)}
                  placeholder="Contoh: PO/DMC/2026/11/0037"
                />
                <small style={{ color: '#64748B', fontSize: 11.5, marginTop: 4, display: 'block' }}>
                  Dokumen Purchase Order resmi dari Damaco kepada dealer ini akan resmi diterbitkan setelah alokasi dikonfirmasi.
                </small>
              </div>

              <div className="form-section">
                <label className="damaco-label">Pilih / Catat Alokasi Dealer Resmi *</label>
                <select
                  className="damaco-input select-styled"
                  value={dealerNote}
                  onChange={(e) => setDealerNote(e.target.value)}
                >
                  <option value="Damaco Authorized Partner Hub Jakarta (Unit Alokasi Ready)">
                    Damaco Authorized Partner Hub Jakarta (Unit Alokasi Ready)
                  </option>
                  <option value="Dealer Distribusi Wilayah Jawa Timur & Bali (Ready Stock)">
                    Dealer Distribusi Wilayah Jawa Timur & Bali (Ready Stock)
                  </option>
                  <option value="Principal Direct Import Clearance (Gudang Pusat Cikarang)">
                    Principal Direct Import Clearance (Gudang Pusat Cikarang)
                  </option>
                  <option value="Dealer Spesialis Sensor Survei Geospasial Bandung">
                    Dealer Spesialis Sensor Survei Geospasial Bandung
                  </option>
                </select>
              </div>

              <div className="form-section">
                <label className="damaco-label">Status Alokasi Unit & Verifikasi</label>
                <div style={{ background: '#FAF8F5', padding: 12, borderRadius: 8, fontSize: 13, border: '1px solid #EBE7DF' }}>
                  <div style={{ color: '#16A34A', fontWeight: 600 }}>✓ Unit tersedia & lolos uji serial number dealer</div>
                  <div style={{ color: '#64748B', marginTop: 4 }}>Setelah alokasi dikonfirmasi, PO Damaco resmi diterbitkan ke dealer untuk reservasi unit dan pesanan berlanjut ke tahap penerbitan Invoice.</div>
                </div>
              </div>
            </>
          )}

          {activeActionModalType === 'buat_invoice' && (() => {
            const grandTotal = modalActionOrder.total || 0;
            const dpp = Math.round(grandTotal / 1.11);
            const ppn = grandTotal - dpp;
            const today = new Date();
            const nomorInvoice = `INV/${today.getFullYear()}/${String(today.getMonth()+1).padStart(2,'0')}/${modalActionOrder.nomor?.slice(-4) || '0001'}`;
            const jatuhTempo = new Date(today); jatuhTempo.setDate(today.getDate() + 14);
            const fmtDate = (d) => d.toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' });
            const items = modalActionOrder.items || [{ nama: modalActionOrder.detail || 'Produk Damaco', qty: 1, harga: dpp }];
            const poRef = (modalActionOrder.nomorPo && modalActionOrder.nomorPo.toLowerCase() !== 'po')
              ? modalActionOrder.nomorPo
              : (modalActionOrder.poNumber && modalActionOrder.poNumber.toLowerCase() !== 'po' ? modalActionOrder.poNumber : (modalActionOrder.poCustomerNomor || '-'));
            return (
              <div style={{ fontFamily: 'sans-serif', fontSize: 13 }}>
                {/* Kop Surat */}
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom: 16, paddingBottom: 12, borderBottom: '2px solid #286845' }}>
                  <div style={{ display:'flex', alignItems:'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, background: '#286845', borderRadius: 8, display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700, fontSize:18 }}>D</div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15, color: '#18251F' }}>PT Damaco Teknologi Presisi</div>
                      <div style={{ color: '#64748B', fontSize: 11 }}>Kawasan Industri Modern Cikarang Blok C-12, Bekasi</div>
                      <div style={{ color: '#64748B', fontSize: 11 }}>enterprise@damaco.id | (021) 8990-8800</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, fontSize: 17, color: '#286845', letterSpacing: 1 }}>INVOICE</div>
                    <div style={{ color: '#64748B', fontSize: 11, marginTop: 2 }}>No: <strong style={{color:'#18251F'}}>{nomorInvoice}</strong></div>
                    <div style={{ color: '#64748B', fontSize: 11 }}>Tanggal: {fmtDate(today)}</div>
                    <div style={{ color: '#64748B', fontSize: 11 }}>Jatuh Tempo: <strong style={{color:'#DC2626'}}>{fmtDate(jatuhTempo)}</strong></div>
                  </div>
                </div>

                {/* Kepada */}
                <div style={{ display:'flex', gap: 24, marginBottom: 14 }}>
                  <div style={{ flex: 1, background: '#F8FAFC', borderRadius: 6, padding: '8px 12px', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#286845', letterSpacing: 1, marginBottom: 4 }}>DITAGIHKAN KEPADA:</div>
                    <div style={{ fontWeight: 700, color: '#18251F' }}>{modalActionOrder.customerNama}</div>
                    <div style={{ color: '#64748B', fontSize: 11 }}>Up. Divisi Pengadaan & Operasional</div>
                    <div style={{ color: '#64748B', fontSize: 11 }}>Ref PO: {poRef}</div>
                  </div>
                  <div style={{ flex: 1, background: '#F0FDF4', borderRadius: 6, padding: '8px 12px', border: '1px solid #BBF7D0' }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#286845', letterSpacing: 1, marginBottom: 4 }}>INSTRUKSI PEMBAYARAN:</div>
                    <div style={{ fontWeight: 600, color: '#18251F', fontSize: 12 }}>Bank Mandiri (Persero) Tbk</div>
                    <div style={{ color: '#18251F', fontSize: 13, fontWeight: 700 }}>123-00-9988776-5</div>
                    <div style={{ color: '#64748B', fontSize: 11 }}>a/n PT Damaco Teknologi Presisi</div>
                  </div>
                </div>

                {/* Tabel Item */}
                <table style={{ width:'100%', borderCollapse:'collapse', marginBottom: 10, fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: '#286845', color: '#fff' }}>
                      <th style={{ padding: '6px 8px', textAlign:'left', borderRadius: '4px 0 0 0', width: 24 }}>No</th>
                      <th style={{ padding: '6px 8px', textAlign:'left' }}>Deskripsi</th>
                      <th style={{ padding: '6px 8px', textAlign:'center', width: 40 }}>Qty</th>
                      <th style={{ padding: '6px 8px', textAlign:'right', width: 110 }}>Harga Satuan</th>
                      <th style={{ padding: '6px 8px', textAlign:'right', borderRadius: '0 4px 0 0', width: 110 }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #E2E8F0', background: i % 2 === 0 ? '#fff' : '#F8FAFC' }}>
                        <td style={{ padding: '7px 8px', color: '#64748B' }}>{i+1}</td>
                        <td style={{ padding: '7px 8px', fontWeight: 500 }}>
                          <div>{item.nama || item.name || modalActionOrder.detail}</div>
                          <div style={{ fontSize: 10, color: '#64748B' }}>Garansi Resmi Damaco Enterprise 2 Tahun + Support Teknis 24/7</div>
                        </td>
                        <td style={{ padding: '7px 8px', textAlign:'center' }}>{item.qty || 1}</td>
                        <td style={{ padding: '7px 8px', textAlign:'right' }}>Rp {(item.harga || dpp).toLocaleString('id-ID')}</td>
                        <td style={{ padding: '7px 8px', textAlign:'right', fontWeight: 600 }}>Rp {((item.harga || dpp) * (item.qty || 1)).toLocaleString('id-ID')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Totals */}
                <div style={{ display:'flex', justifyContent:'flex-end' }}>
                  <div style={{ width: 220, fontSize: 12 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', padding: '4px 0', borderBottom: '1px solid #E2E8F0' }}>
                      <span style={{ color:'#64748B' }}>Subtotal (DPP)</span>
                      <span>Rp {dpp.toLocaleString('id-ID')}</span>
                    </div>
                    <div style={{ display:'flex', justifyContent:'space-between', padding: '4px 0', borderBottom: '1px solid #E2E8F0' }}>
                      <span style={{ color:'#64748B' }}>PPN 11%</span>
                      <span>Rp {ppn.toLocaleString('id-ID')}</span>
                    </div>
                    <div style={{ display:'flex', justifyContent:'space-between', padding: '6px 0', fontWeight: 700, fontSize: 14, color: '#286845' }}>
                      <span>Grand Total</span>
                      <span>Rp {grandTotal.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 10, padding: '8px 10px', background: '#FFF7ED', borderRadius: 6, border: '1px solid #FED7AA', fontSize: 11, color: '#92400E' }}>
                  ⚠ Mohon cantumkan nomor referensi <strong>{nomorInvoice}</strong> pada berita transfer. Faktur Pajak Elektronik akan diterbitkan setelah pembayaran diterima.
                </div>
              </div>
            );
          })()}

          {activeActionModalType === 'kirim_barang' && (
            <>
              <div className="form-grid-2">
                <div className="form-section">
                  <label className="damaco-label">Pilih Ekspedisi / Armada *</label>
                  <select
                    className="damaco-input select-styled"
                    value={ekspedisiTipe}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEkspedisiTipe(val);
                      const tStr = `${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}`;
                      const rSfx = String(Math.floor(1000 + Math.random() * 9000));
                      const GUDANG_PUSAT_CIKARANG = 'Gudang Pusat PT Damaco Teknologi Presisi, Kawasan Industri Modern Cikarang Blok C-12, Bekasi, Jawa Barat (Titik Pengambilan Langsung oleh Customer)';

                      if (val === 'Ambil Mandiri di Gudang Cikarang') {
                        setDriverInfo('Diambil PIC Customer (Membawa BAST)');
                        setAlamatTujuanKirim(GUDANG_PUSAT_CIKARANG);
                        setNomorResiKirim(`BAST-PKP-${tStr}-${rSfx}`);
                      } else {
                        if (alamatTujuanKirim.includes('Cikarang') && modalActionOrder.alamatPengiriman) {
                          setAlamatTujuanKirim(modalActionOrder.alamatPengiriman || modalActionOrder.alamat || '');
                        }
                        if (val === 'Damaco Direct Secure Fleet') {
                          setDriverInfo('Driver: Bpk. Joko - 0812-9988-1122');
                          setNomorResiKirim(`DMC-EXP-${tStr}-${rSfx}`);
                        } else if (val === 'JNE Trucking (JTR)') {
                          setDriverInfo('Layanan Kargo Darat Khusus Elektronik');
                          setNomorResiKirim(`JTR-${tStr}-${rSfx}`);
                        } else if (val === 'Garuda Indonesia Cargo') {
                          setDriverInfo('Kargo Udara Flight Prioritas');
                          setNomorResiKirim(`GA-CARGO-${tStr}-${rSfx}`);
                        } else if (val === 'SiCepat Cargo B2B') {
                          setDriverInfo('Pallet Tracked B2B Transit');
                          setNomorResiKirim(`SC-B2B-${tStr}-${rSfx}`);
                        } else {
                          setDriverInfo('');
                          setNomorResiKirim(`EXP-${tStr}-${rSfx}`);
                        }
                      }
                    }}
                    required
                  >
                    <option value="Damaco Direct Secure Fleet">Damaco Direct Secure Fleet (Armada Internal)</option>
                    <option value="JNE Trucking (JTR)">JNE Trucking (JTR) - Kargo Darat</option>
                    <option value="Garuda Indonesia Cargo">Garuda Indonesia Cargo (Kargo Udara)</option>
                    <option value="SiCepat Cargo B2B">SiCepat Cargo B2B</option>
                    <option value="Ambil Mandiri di Gudang Cikarang">Ambil Mandiri di Gudang Pusat Cikarang</option>
                    <option value="Ekspedisi Khusus Rekanan Klien">Ekspedisi Khusus Rekanan Klien</option>
                  </select>
                </div>

                <div className="form-section">
                  <label className="damaco-label">
                    {ekspedisiTipe.toLowerCase().includes('ambil mandiri') ? 'Pihak Pengambil Unit *' : 'Driver / Detail Petugas Logistik *'}
                  </label>
                  <input
                    type="text"
                    required
                    className="damaco-input"
                    value={driverInfo}
                    onChange={(e) => setDriverInfo(e.target.value)}
                    placeholder={ekspedisiTipe.toLowerCase().includes('ambil mandiri') ? 'Contoh: Diambil PIC Customer (Membawa BAST & KTP)' : 'Contoh: Driver: Bpk. Joko - 0812-9988-1122'}
                  />
                </div>
              </div>

              <div className="form-section">
                <label className="damaco-label">
                  {ekspedisiTipe.toLowerCase().includes('ambil mandiri') ? 'Nomor Berita Acara (BAST) / Surat Jalan Pengambilan *' : 'Nomor Resi / AWB / Surat Jalan Resmi *'}
                </label>
                <input
                  type="text"
                  required
                  className="damaco-input"
                  value={nomorResiKirim}
                  onChange={(e) => setNomorResiKirim(e.target.value)}
                  placeholder={ekspedisiTipe.toLowerCase().includes('ambil mandiri') ? 'Contoh: BAST-PKP-20261118-6486' : 'Contoh: DMC-EXP-20261118-3085'}
                />
                <small style={{ color: '#64748B', fontSize: 11.5, marginTop: 4, display: 'block' }}>
                  {ekspedisiTipe.toLowerCase().includes('ambil mandiri')
                    ? 'Nomor surat jalan / BAST ini wajib ditunjukkan PIC customer saat serah terima fisik unit di gudang.'
                    : 'Nomor resi/tracking ini akan dapat dipantau langsung oleh customer melalui portal pesanan.'}
                </small>
              </div>

              <div className="form-section">
                <label className="damaco-label">
                  {ekspedisiTipe.toLowerCase().includes('ambil mandiri') ? 'Lokasi Titik Pengambilan Unit (Self-Pickup) *' : 'Alamat Tujuan Pengiriman Unit *'}
                </label>
                <textarea
                  rows={2}
                  required
                  className="damaco-input"
                  value={alamatTujuanKirim}
                  onChange={(e) => setAlamatTujuanKirim(e.target.value)}
                  placeholder={ekspedisiTipe.toLowerCase().includes('ambil mandiri') ? 'Alamat Gudang Titik Pengambilan...' : 'Alamat lengkap tujuan pengiriman...'}
                />
                {ekspedisiTipe.toLowerCase().includes('ambil mandiri') && (
                  <small style={{ color: '#286845', fontSize: 11.5, marginTop: 4, display: 'block' }}>
                    🏢 Customer mengambil unit langsung di Gudang Pusat Damaco Cikarang. Alamat kantor terdaftar customer: {modalActionOrder.alamatPengiriman || modalActionOrder.alamat || '-'}
                  </small>
                )}
              </div>

              <div className="form-section">
                <label className="damaco-label">Instruksi & Catatan Khusus Pengiriman</label>
                <input
                  type="text"
                  className="damaco-input"
                  value={catatanKirim}
                  onChange={(e) => setCatatanKirim(e.target.value)}
                  placeholder="Catatan penanganan paket drone, kalibrasi, dll..."
                />
              </div>

              <div className="form-section">
                <label className="damaco-label">Rincian Paket Siap Kirim</label>
                <div style={{ background: '#FAF8F5', padding: 12, borderRadius: 8, fontSize: 13, border: '1px solid #EBE7DF' }}>
                  <div style={{ fontWeight: 600, color: '#286845' }}>{modalActionOrder.detail}</div>
                  <div style={{ color: '#64748B', marginTop: 4 }}>
                    Total Nilai Transaksi: <strong style={{ color: '#18251F' }}>Rp {modalActionOrder.total?.toLocaleString('id-ID')}</strong> (Telah Lunas)
                  </div>
                </div>
              </div>
            </>
          )}

          {activeActionModalType === 'verifikasi_pembayaran' && (
            <>
              {/* Bukti Pembayaran dari Customer */}
              <div className="form-section">
                <label className="damaco-label">Bukti Pembayaran dari Customer</label>
                {modalActionOrder.paymentProofUploaded ? (
                  <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 8, padding: 14, fontSize: 13 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                      <FiCheckCircle size={16} style={{ color: '#16A34A', flexShrink: 0 }} />
                      <strong style={{ color: '#15803D' }}>Bukti transfer telah diunggah oleh customer</strong>
                    </div>

                    {/* Dokumen Card & Tombol Pratinjau Dokumen */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FFFFFF', padding: '10px 14px', borderRadius: 8, border: '1px solid #BBF7D0', marginBottom: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, marginRight: 8 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 6, background: (modalActionOrder.proofFileName || '').toLowerCase().endsWith('.pdf') ? '#FEE2E2' : '#E0F2FE', color: (modalActionOrder.proofFileName || '').toLowerCase().endsWith('.pdf') ? '#DC2626' : '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 11, flexShrink: 0 }}>
                          {(modalActionOrder.proofFileName || '').toLowerCase().endsWith('.pdf') ? 'PDF' : 'IMG'}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: 13,
                              color: '#0F172A',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              maxWidth: 220,
                            }}
                            title={modalActionOrder.proofFileName || 'Bukti_Transfer.jpg'}
                          >
                            {modalActionOrder.proofFileName || 'Bukti_Transfer.jpg'}
                          </div>
                          <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>
                            Lampiran bukti transfer diunggah customer
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                        <button
                          type="button"
                          style={{
                            background: '#286845',
                            color: '#fff',
                            border: 'none',
                            padding: '7px 12px',
                            borderRadius: 6,
                            cursor: 'pointer',
                            fontSize: 12,
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                          }}
                          onClick={() => openProofPreview(modalActionOrder)}
                          title="Lihat berkas asli bukti pembayaran yang diunggah customer"
                        >
                          <FiEye size={13} /> Lihat Bukti
                        </button>
                        <button
                          type="button"
                          style={{
                            background: '#F8FAFC',
                            color: '#334155',
                            border: '1px solid #CBD5E1',
                            padding: '7px 12px',
                            borderRadius: 6,
                            cursor: 'pointer',
                            fontSize: 12,
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                          }}
                          onClick={() => downloadProofFile(modalActionOrder)}
                          title="Unduh berkas bukti pembayaran customer ke komputer"
                        >
                          <FiDownload size={13} /> Unduh
                        </button>
                      </div>
                    </div>

                    {/* Ringkasan Rincian Transfer */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px', color: '#374151', padding: '0 2px' }}>
                      <div>
                        <span style={{ color: '#6B7280', fontSize: 11 }}>Bank Pengirim:</span>
                        <div style={{ fontWeight: 600, color: '#1E293B' }}>{modalActionOrder.bankPengirim || 'Bank Mandiri'}</div>
                      </div>
                      <div>
                        <span style={{ color: '#6B7280', fontSize: 11 }}>No. Referensi Transfer:</span>
                        <div style={{ fontWeight: 600, color: '#1E293B' }}>{modalActionOrder.nomorReferensiTransfer || '-'}</div>
                      </div>
                      <div>
                        <span style={{ color: '#6B7280', fontSize: 11 }}>Nama Pengirim:</span>
                        <div style={{ fontWeight: 600, color: '#1E293B' }}>{modalActionOrder.namaPengirim || modalActionOrder.customerNama}</div>
                      </div>
                      <div>
                        <span style={{ color: '#6B7280', fontSize: 11 }}>Nominal di Bukti:</span>
                        <div style={{ fontWeight: 700, color: '#286845' }}>Rp {modalActionOrder.total?.toLocaleString('id-ID')}</div>
                      </div>
                    </div>

                    {modalActionOrder.catatanBukti && (
                      <div style={{ marginTop: 10, padding: '6px 10px', background: '#fff', borderRadius: 6, fontSize: 12, color: '#6B7280', border: '1px solid #E2E8F0' }}>
                        Catatan customer: <em>"{modalActionOrder.catatanBukti}"</em>
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 8, padding: 12, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#92400E' }}>
                    <FiAlertCircle size={16} style={{ flexShrink: 0 }} />
                    Customer belum mengunggah bukti pembayaran. Verifikasi manual via mutasi rekening.
                  </div>
                )}
              </div>

              {/* Form Verifikasi Finance */}
              <div className="form-grid-2">
                <div className="form-section">
                  <label className="damaco-label">Tanggal Verifikasi Masuk *</label>
                  <input
                    type="date"
                    required
                    className="damaco-input"
                    value={tanggalVerifikasi}
                    onChange={(e) => setTanggalVerifikasi(e.target.value)}
                  />
                </div>
                <div className="form-section">
                  <label className="damaco-label">Nominal Tagihan</label>
                  <div style={{ background: '#F1F5F9', padding: '10px 12px', borderRadius: 8, fontSize: 13, fontWeight: 700, color: '#286845', border: '1px solid #E2E8F0' }}>
                    Rp {modalActionOrder.total?.toLocaleString('id-ID')}
                  </div>
                </div>
              </div>

              <div className="form-section">
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', fontSize: 13, color: '#374151', background: isConfirmedMatch ? '#F0FDF4' : '#FFF7ED', border: `1px solid ${isConfirmedMatch ? '#BBF7D0' : '#FED7AA'}`, borderRadius: 8, padding: 12 }}>
                  <input
                    type="checkbox"
                    checked={isConfirmedMatch}
                    onChange={(e) => setIsConfirmedMatch(e.target.checked)}
                    style={{ marginTop: 2, flexShrink: 0, accentColor: '#286845', width: 16, height: 16 }}
                  />
                  <span>
                    <strong>Konfirmasi:</strong> Saya menyatakan bahwa dana sebesar <strong style={{ color: '#286845' }}>Rp {modalActionOrder.total?.toLocaleString('id-ID')}</strong> telah <strong>masuk dan sesuai</strong> pada mutasi rekening koran Bank Mandiri PT Damaco Teknologi Presisi.
                  </span>
                </label>
              </div>
            </>
          )}

          {activeActionModalType === 'verifikasi_penerimaan' && (
            <>
              {/* Bukti Barang Diterima dari Customer */}
              <div className="form-section">
                <label className="damaco-label">Dokumen Bukti Barang Diterima (Customer)</label>
                <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 8, padding: 14, fontSize: 13 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <FiCheckCircle size={16} style={{ color: '#16A34A', flexShrink: 0 }} />
                    <strong style={{ color: '#15803D' }}>Customer telah mengonfirmasi barang diterima & mengunggah berkas</strong>
                  </div>

                  {/* Card Dokumen Bukti */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FFFFFF', padding: '10px 14px', borderRadius: 8, border: '1px solid #BBF7D0', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, marginRight: 8 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 6, background: (modalActionOrder.receiptProofFileName || '').toLowerCase().endsWith('.pdf') ? '#FEE2E2' : '#DCFCE7', color: (modalActionOrder.receiptProofFileName || '').toLowerCase().endsWith('.pdf') ? '#DC2626' : '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 11, flexShrink: 0 }}>
                        {(modalActionOrder.receiptProofFileName || '').toLowerCase().endsWith('.pdf') ? 'PDF' : 'IMG'}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 13, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {modalActionOrder.receiptProofFileName || 'Bukti_Penerimaan.jpg'}
                        </div>
                        <div style={{ fontSize: 11, color: '#64748B' }}>
                          Dokumen bukti serah terima customer • Siap diverifikasi
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={() => openReceiptProofPreview(modalActionOrder)}
                        style={{
                          background: '#286845',
                          color: '#fff',
                          border: 'none',
                          padding: '6px 12px',
                          borderRadius: 6,
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <FiEye size={13} /> Lihat Bukti
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadReceiptProofFile(modalActionOrder)}
                        style={{
                          background: '#F1F5F9',
                          color: '#334155',
                          border: '1px solid #CBD5E1',
                          padding: '6px 10px',
                          borderRadius: 6,
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <FiDownload size={13} /> Unduh
                      </button>
                    </div>
                  </div>

                  {/* Rincian Penerima */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 12px', fontSize: 12, color: '#475569' }}>
                    <div>
                      <span style={{ color: '#64748B' }}>PIC Penerima:</span>
                      <div style={{ fontWeight: 700, color: '#0F172A' }}>
                        {modalActionOrder.receiptProofReceiver || modalActionOrder.customerNama}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: '#64748B' }}>Tanggal Penerimaan:</span>
                      <div style={{ fontWeight: 700, color: '#0F172A' }}>
                        {modalActionOrder.receiptProofDate || new Date().toISOString().split('T')[0]}
                      </div>
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <span style={{ color: '#64748B' }}>Ekspedisi / Pengiriman:</span>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>
                        {modalActionOrder.ekspedisi || 'Damaco Direct Secure Fleet'} (Resi: {modalActionOrder.noResi || modalActionOrder.nomorResi || '-'})
                      </div>
                    </div>
                    {modalActionOrder.receiptProofNote && (
                      <div style={{ gridColumn: '1 / -1', background: '#FFFFFF', padding: '8px 10px', borderRadius: 6, border: '1px solid #E2E8F0', marginTop: 4 }}>
                        <span style={{ color: '#64748B', fontSize: 11 }}>Catatan Customer:</span>
                        <div style={{ color: '#0F172A', fontSize: 12, marginTop: 2 }}>
                          "{modalActionOrder.receiptProofNote}"
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-section">
                  <label className="damaco-label">Tanggal Verifikasi Selesai *</label>
                  <input
                    type="date"
                    className="damaco-input"
                    value={tanggalVerifikasi}
                    onChange={(e) => setTanggalVerifikasi(e.target.value)}
                    required
                  />
                </div>
                <div className="form-section">
                  <label className="damaco-label">Status Akhir Pesanan</label>
                  <div style={{ background: '#DCFCE7', padding: '10px 12px', borderRadius: 8, fontSize: 13, fontWeight: 700, color: '#166534', border: '1px solid #BBF7D0' }}>
                    ✓ Selesai Penuh (Tutup Transaksi)
                  </div>
                </div>
              </div>

              <div className="form-section">
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', fontSize: 13, color: '#374151', background: isConfirmedReceiptMatch ? '#F0FDF4' : '#FFF7ED', border: `1px solid ${isConfirmedReceiptMatch ? '#BBF7D0' : '#FED7AA'}`, borderRadius: 8, padding: 12 }}>
                  <input
                    type="checkbox"
                    checked={isConfirmedReceiptMatch}
                    onChange={(e) => setIsConfirmedReceiptMatch(e.target.checked)}
                    style={{ marginTop: 2, flexShrink: 0, accentColor: '#286845', width: 16, height: 16 }}
                  />
                  <span>
                    <strong>Konfirmasi:</strong> Saya telah memeriksa bahwa fisik barang/unit telah diterima oleh customer dengan baik dan bukti serah terima / BAST resmi telah sah.
                  </span>
                </label>
              </div>
            </>
          )}

          <div className="order-modal-footer">
            <button type="button" className="btn-damaco-cancel" onClick={handleClose}>
              Batal
            </button>
            <button type="submit" className="btn-damaco-primary">
              {activeActionModalType === 'terbitkan_penawaran' && 'Terbitkan Surat Penawaran →'}
              {activeActionModalType === 'input_po' && 'Simpan & Lanjut Urus Dealer →'}
              {activeActionModalType === 'urus_dealer' && 'Terbitkan PO Dealer & Selesai Alokasi →'}
              {activeActionModalType === 'buat_invoice' && 'Terbitkan Invoice Resmi →'}
              {activeActionModalType === 'kirim_barang' && 'Berangkatkan Pengiriman Unit →'}
              {activeActionModalType === 'verifikasi_pembayaran' && 'Konfirmasi Lunas & Lanjut ke Pengiriman →'}
              {activeActionModalType === 'verifikasi_penerimaan' && 'Konfirmasi Penerimaan & Selesaikan Transaksi ✓'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WorkflowActionModal;

