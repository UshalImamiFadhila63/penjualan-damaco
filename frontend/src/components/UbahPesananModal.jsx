import React, { useState, useEffect } from 'react';
import { FiX, FiPlus, FiMinus, FiTrash2, FiMapPin, FiFileText, FiCheck, FiTruck } from 'react-icons/fi';
import { useDamaco } from '../context/DamacoContext';
import { formatRupiah } from '../utils/format';
import toast from 'react-hot-toast';

const UbahPesananModal = ({ isOpen, onClose, order, onSave }) => {
  const { products } = useDamaco();

  const [items, setItems] = useState([]);
  const [alamat, setAlamat] = useState('');
  const [metodePengiriman, setMetodePengiriman] = useState('Damaco Direct Secure Courier');
  const [notes, setNotes] = useState('');
  const [selectedNewProdId, setSelectedNewProdId] = useState('');

  useEffect(() => {
    if (!isOpen || !order) return;
    const initialItems = (order.items && order.items.length > 0)
      ? order.items.map(it => ({
          productId: it.productId || it.id || '',
          nama: it.nama,
          harga: it.harga || 0,
          qty: it.qty || 1,
        }))
      : [
          {
            productId: 'PRD-1',
            nama: order.detail || 'Unit Drone Damaco',
            harga: order.total || 0,
            qty: 1,
          },
        ];
    setItems(initialItems);
    setAlamat(order.alamatPengiriman || order.alamat || '');
    setMetodePengiriman(order.metodePengiriman || 'Damaco Direct Secure Courier');
    setNotes(order.catatan || '');
    setSelectedNewProdId(products && products[0] ? String(products[0].id) : '');
  }, [isOpen, order, products]);

  // Guard after hooks
  if (!isOpen || !order) return null;

  const handleQtyChange = (index, delta) => {
    setItems(prev => {
      const next = [...prev];
      const newQty = Math.max(1, (next[index].qty || 1) + delta);
      next[index] = { ...next[index], qty: newQty };
      return next;
    });
  };

  const handleRemoveItem = (index) => {
    if (items.length <= 1) {
      toast.error('Pesanan harus memiliki minimal 1 produk. Jika ingin membatalkan semua, silakan gunakan tombol Batalkan Permintaan.');
      return;
    }
    setItems(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleAddNewItem = () => {
    if (!selectedNewProdId) return;
    const foundProd = (products || []).find(p => String(p.id) === String(selectedNewProdId));
    if (!foundProd) return;

    // Check if item already exists
    const existingIdx = items.findIndex(it => it.nama.toLowerCase() === foundProd.nama.toLowerCase());
    if (existingIdx >= 0) {
      handleQtyChange(existingIdx, 1);
      toast.success(`Jumlah ${foundProd.nama} ditambah 1.`);
      return;
    }

    setItems(prev => [
      ...prev,
      {
        productId: foundProd.id,
        nama: foundProd.nama,
        harga: foundProd.harga || 0,
        qty: 1,
      },
    ]);
    toast.success(`${foundProd.nama} ditambahkan.`);
  };

  const grandTotal = items.reduce((acc, it) => acc + ((it.qty || 1) * (Number(it.harga) || 0)), 0);
  const dpp = Math.round(grandTotal / 1.11);
  const ppn = grandTotal - dpp;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error('Daftar barang tidak boleh kosong.');
      return;
    }
    if (!alamat.trim()) {
      toast.error('Alamat pengiriman unit tidak boleh kosong.');
      return;
    }

    const formattedItems = items.map(it => ({
      ...it,
      subtotal: (it.qty || 1) * (Number(it.harga) || 0),
    }));

    onSave({
      items: formattedItems,
      alamat: alamat.trim(),
      notes: notes.trim(),
      metodePengiriman,
    });
    onClose();
  };

  return (
    <div className="katalog-modal-backdrop" onClick={onClose}>
      <div
        className="katalog-modal-container ubah-pesanan-modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '640px',
          width: '92%',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '16px',
          overflow: 'hidden',
          background: '#FFFFFF',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            background: '#FAFAF8',
            flexShrink: 0,
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-block',
                background: '#E8F1E9',
                color: '#286845',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.06em',
                padding: '3px 8px',
                borderRadius: '4px',
                marginBottom: 6,
              }}
            >
              UBAH RINCIAN PERMINTAAN
            </span>
            <h3 className="font-serif" style={{ margin: '0 0 4px 0', fontSize: '20px', color: '#18251F' }}>
              Pesanan {order.nomor}
            </h3>
            <p style={{ margin: 0, fontSize: '13px', color: '#64748B', lineHeight: 1.4 }}>
              Ubah jumlah unit, tambah produk lain, atau sesuaikan alamat pengiriman sebelum penawaran resmi diterbitkan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            style={{
              background: '#F1F5F9',
              border: 'none',
              borderRadius: '8px',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#475569',
              flexShrink: 0,
              marginLeft: 12,
            }}
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Form Wrap with Scrollable Body & Sticky Footer */}
        <form
          onSubmit={handleSubmit}
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minHeight: 0,
            overflow: 'hidden',
          }}
        >
          {/* Scrollable Form Body */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '20px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            {/* Section 1: Daftar Barang */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <label style={{ fontSize: 12.5, fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Daftar Barang & Jumlah Unit ({items.length})
                </label>
              </div>

              {/* Items List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {items.map((it, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: '10px',
                      gap: 12,
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {it.nama}
                      </div>
                      <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                        Rp {formatRupiah(it.harga)} / unit
                      </div>
                    </div>

                    {/* Quantity Stepper */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={() => handleQtyChange(idx, -1)}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 6,
                          border: '1px solid #CBD5E1',
                          background: '#FFFFFF',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#475569',
                        }}
                      >
                        <FiMinus size={13} />
                      </button>
                      <span style={{ minWidth: 26, textAlign: 'center', fontWeight: 700, fontSize: 14, color: '#0F172A' }}>
                        {it.qty || 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQtyChange(idx, 1)}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 6,
                          border: '1px solid #CBD5E1',
                          background: '#FFFFFF',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#475569',
                        }}
                      >
                        <FiPlus size={13} />
                      </button>
                    </div>

                    {/* Subtotal Item */}
                    <div style={{ minWidth: 110, textAlign: 'right', fontWeight: 600, fontSize: 13.5, color: '#166534', flexShrink: 0 }}>
                      Rp {formatRupiah((it.qty || 1) * (Number(it.harga) || 0))}
                    </div>

                    {/* Delete Item Button */}
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      title="Hapus produk ini"
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#EF4444',
                        cursor: 'pointer',
                        padding: 6,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 6,
                        flexShrink: 0,
                      }}
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Quick Add Product From Catalog */}
              <div
                style={{
                  display: 'flex',
                  gap: 10,
                  marginTop: 12,
                  padding: '10px 12px',
                  background: '#F1F5F9',
                  border: '1px dashed #CBD5E1',
                  borderRadius: '10px',
                  alignItems: 'center',
                  boxSizing: 'border-box',
                }}
              >
                <select
                  value={selectedNewProdId}
                  onChange={(e) => setSelectedNewProdId(e.target.value)}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: '8px 12px',
                    borderRadius: 6,
                    border: '1px solid #CBD5E1',
                    fontSize: 12.5,
                    background: '#FFFFFF',
                    color: '#0F172A',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  {(products || []).map(p => (
                    <option key={p.id} value={p.id}>
                      {p.nama} — Rp {formatRupiah(p.harga)}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddNewItem}
                  style={{
                    background: '#286845',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: 6,
                    padding: '8px 14px',
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  <FiPlus size={14} />
                  <span>Tambah Produk</span>
                </button>
              </div>
            </div>

            {/* Section 2: Alamat Pengiriman */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#1E293B', marginBottom: 6 }}>
                <FiMapPin size={14} color="#286845" />
                <span>Alamat Pengiriman Unit *</span>
              </label>
              <textarea
                rows={2}
                required
                className="field-input"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                placeholder="Masukkan alamat pengiriman unit yang lengkap..."
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '13px',
                  lineHeight: 1.4,
                  resize: 'vertical',
                }}
              />
            </div>

            {/* Section 2.5: Pilihan Metode Pengiriman */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#1E293B', marginBottom: 6 }}>
                <FiTruck size={14} color="#286845" />
                <span>Pilihan Metode Pengiriman Unit *</span>
              </label>
              <select
                className="field-input select-styled"
                value={metodePengiriman}
                onChange={(e) => setMetodePengiriman(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '13px',
                  background: '#FFFFFF',
                }}
              >
                <option value="Damaco Direct Secure Courier">Damaco Direct Secure Courier (Armada Khusus Damaco)</option>
                <option value="Ambil Mandiri (Gudang Cikarang)">Ambil Mandiri di Gudang Pusat Cikarang</option>
                <option value="Kargo Udara (Luar Pulau)">Kargo Udara (Luar Pulau & Express)</option>
                <option value="JNE Trucking (JTR)">JNE Trucking (JTR) - Kargo Darat Khusus Elektronik</option>
              </select>
            </div>

            {/* Section 3: Catatan Spesifikasi */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#1E293B', marginBottom: 6 }}>
                <FiFileText size={14} color="#286845" />
                <span>Catatan Tambahan / Spesifikasi Proyek</span>
              </label>
              <textarea
                rows={2}
                className="field-input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Butuh surat dukungan distributor dan jadwal demo uji terbang..."
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '13px',
                  lineHeight: 1.4,
                  resize: 'vertical',
                }}
              />
            </div>

            {/* Total Calculation Card */}
            <div
              style={{
                background: '#F0FDF4',
                border: '1px solid #BBF7D0',
                borderRadius: '10px',
                padding: '14px 16px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#166534', marginBottom: 4 }}>
                <span>Subtotal Barang (DPP)</span>
                <span style={{ fontWeight: 600 }}>Rp {formatRupiah(dpp)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#166534', marginBottom: 8 }}>
                <span>PPN 11% (Termasuk)</span>
                <span style={{ fontWeight: 600 }}>Rp {formatRupiah(ppn)}</span>
              </div>
              <div style={{ borderTop: '1px solid #86EFAC', paddingTop: 8, display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 700, color: '#14532D' }}>
                <span>Total Estimasi</span>
                <span style={{ fontSize: 16 }}>Rp {formatRupiah(grandTotal)}</span>
              </div>
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div
            style={{
              padding: '14px 24px',
              borderTop: '1px solid #E2E8F0',
              background: '#FFFFFF',
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: 12,
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              onClick={onClose}
              style={{
                background: '#F1F5F9',
                color: '#475569',
                border: '1px solid #CBD5E1',
                borderRadius: 8,
                padding: '10px 18px',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Batal
            </button>
            <button
              type="submit"
              style={{
                background: '#286845',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: 8,
                padding: '10px 20px',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <FiCheck size={16} />
              <span>Simpan Perubahan Pesanan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UbahPesananModal;
