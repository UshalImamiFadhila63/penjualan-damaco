-- ============================================================
-- Update spesifikasi teknis produk (durasi, jarak, kamera, berat)
-- Database: penjualan_db | Tabel: products
-- Match berdasarkan kolom `kode` (SKU produk)
-- ============================================================

-- ── Drone Utama (7) ──────────────────────────────────────────
UPDATE products SET durasi='55 mnt', jarak='15 km', kamera='20 MP mekanis', berat='0,9 kg'
  WHERE kode='AVN-M4';

UPDATE products SET durasi='90 mnt', jarak='40 km', kamera='45 MP Full-Frame', berat='2,8 kg'
  WHERE kode='TW2-01';

UPDATE products SET durasi='35 mnt', jarak='10 km', kamera='Radar RTK + FPV HD', berat='19,5 kg'
  WHERE kode='AG20-STD';

UPDATE products SET durasi='46 mnt', jarak='15 km', kamera='4/3 CMOS 5.1K', berat='0,89 kg'
  WHERE kode='L5P-01';

UPDATE products SET durasi='120 mnt', jarak='5 km', kamera='Lidar 3D + HD Night', berat='12,5 kg'
  WHERE kode='SCM-01';

UPDATE products SET durasi='45 mnt', jarak='20 km', kamera='Triple Sensor Thermal', berat='4,5 kg'
  WHERE kode='AVN-X8';

UPDATE products SET durasi='42 mnt', jarak='12 km', kamera='Thermal FLIR 640x512', berat='1,4 kg'
  WHERE kode='LUM-SP';

-- ── Starter Pack (4) ─────────────────────────────────────────
UPDATE products SET durasi='3x Baterai', jarak='15 km', kamera='20 MP + RTK Base', berat='12 kg pack'
  WHERE kode='SP-ATL01';

UPDATE products SET durasi='4x Baterai', jarak='10 km', kamera='Full Kit Semprot', berat='35 kg pack'
  WHERE kode='SP-AGR02';

UPDATE products SET durasi='3x Baterai', jarak='15 km', kamera='Kit ND Filter + Cine', berat='4,2 kg pack'
  WHERE kode='SP-LUM03';

UPDATE products SET durasi='2x LiPo Pack', jarak='40 km', kamera='Antena Tracker Set', berat='18 kg pack'
  WHERE kode='SP-TER04';

-- ── Baterai (4) ──────────────────────────────────────────────
UPDATE products SET durasi='55 mnt waktu terbang', jarak='Manajemen daya cerdas', kamera='Indikator LED 4 titik', berat='0,42 kg'
  WHERE kode='BAT-TB65';

UPDATE products SET durasi='35 mnt beban penuh', jarak='Siklus 1.500 kali isi', kamera='Proteksi tahan banting', berat='6,2 kg'
  WHERE kode='BAT-AG30';

UPDATE products SET durasi='90 mnt jelajah', jarak='Voltase stabil 24V', kamera='Konektor emas solid', berat='1,3 kg'
  WHERE kode='BAT-TERRA';

UPDATE products SET durasi='46 mnt terbang', jarak='Sistem proteksi overcharge', kamera='Desain kompak', berat='0,33 kg'
  WHERE kode='BAT-LUMEN';

-- ── Propeller (4) ────────────────────────────────────────────
UPDATE products SET durasi='1 pasang (CW+CCW)', jarak='Serat karbon murni', kamera='Reduksi kebisingan -4dB', berat='45 gram'
  WHERE kode='PRP-CFM4';

UPDATE products SET durasi='Ukuran 38 inch', jarak='Torsi angkat 25 kg', kamera='Material polimer nylon', berat='180 gram'
  WHERE kode='PRP-AGR20';

UPDATE products SET durasi='1 set isi 4 buah', jarak='Mekanisme kunci pegas', kamera='Ujung silikon oranye', berat='28 gram'
  WHERE kode='PRP-LUM5';

UPDATE products SET durasi='Model pusher prop', jarak='High pitch cruising', kamera='Balancing test lolos ISO', berat='65 gram'
  WHERE kode='PRP-TW20';

-- ── Controller (2) ───────────────────────────────────────────
UPDATE products SET durasi='Baterai 6 jam kerja', jarak='Transmisi hingga 15 km', kamera='Layar 2000 nits anti silau', berat='0,75 kg'
  WHERE kode='CTR-MST7';

UPDATE products SET durasi='Baterai ganda hot-swap', jarak='Modem 4G/LTE + Radio 915Mhz', kamera='Dual monitor 10.1 inci', berat='4,2 kg'
  WHERE kode='CTR-GCS2';

-- ── Charger (2) ──────────────────────────────────────────────
UPDATE products SET durasi='Isi 8 baterai sekaligus', jarak='Daya output 2000 Watt', kamera='Smart cooling fan', berat='5,5 kg'
  WHERE kode='CHG-OCTA';

UPDATE products SET durasi='Isi 2 baterai berurutan', jarak='Port USB-C PD 100W', kamera='Indikator digital LCD', berat='0,35 kg'
  WHERE kode='CHG-DUAL';

-- ── Payload & Kamera (2) ─────────────────────────────────────
UPDATE products SET durasi='240.000 titik pantul/detik', jarak='Rentang deteksi 300 meter', kamera='Sensor RGB 20 MP terpadu', berat='0,95 kg'
  WHERE kode='PLD-LIDAR';

UPDATE products SET durasi='5 pita spektral (NDVI/NDRE)', jarak='Kalibrasi sinar matahari DLS-2', kamera='Resolusi 3.2 MP per pita', berat='0,48 kg'
  WHERE kode='PLD-MULTI';

-- ── Tas & Case (2) ───────────────────────────────────────────
UPDATE products SET durasi='IP67 tahan air & debu', jarak='Busa EVA potong laser presisi', kamera='Katup pelepas tekanan otomatis', berat='3,8 kg'
  WHERE kode='CAS-M4HD';

UPDATE products SET durasi='Bahan Cordura 1000D', jarak='Raincover terintegrasi', kamera='Kompartemen laptop 16 inci', berat='1,4 kg'
  WHERE kode='CAS-BP01';

-- ── Aksesoris (3) ────────────────────────────────────────────
UPDATE products SET durasi='Baterai internal 12 jam', jarak='Multi-konstelasi GPS/Glonass/Beidou', kamera='Tripod serat karbon include', berat='4,6 kg'
  WHERE kode='ACC-DRTK';

UPDATE products SET durasi='Kapasitas lepas muatan 5 kg', jarak='Aktivasi via remote kontrol', kamera='Servo aloi presisi', berat='0,28 kg'
  WHERE kode='ACC-DROP';

UPDATE products SET durasi='Sorot 10.200 Lumens / 100m', jarak='Suara jangkau 400 meter', kamera='Gimbal tilt otomatis', berat='0,45 kg'
  WHERE kode='ACC-SPML';

-- ── Verifikasi ───────────────────────────────────────────────
SELECT kode, nama, durasi, jarak, kamera, berat
FROM products
WHERE durasi IS NOT NULL AND durasi != ''
ORDER BY kategori, nama;
