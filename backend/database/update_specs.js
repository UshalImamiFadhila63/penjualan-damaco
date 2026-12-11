const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function updateSpecs() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'penjualan_db',
    multipleStatements: true,
  });

  console.log('✅ Terhubung ke database penjualan_db');

  const sql = fs.readFileSync(path.join(__dirname, 'update_specs.sql'), 'utf8');
  const statements = sql
    .split('\n')
    .filter(line => line.trim().startsWith('UPDATE'))
    .map(line => line.trim());

  let updated = 0;
  for (const stmt of statements) {
    const [result] = await conn.execute(stmt);
    if (result.affectedRows > 0) {
      console.log(`✅ ${result.affectedRows} baris diupdate: ${stmt.match(/WHERE nama='([^']+)'/)?.[1]}`);
      updated++;
    } else {
      console.log(`⚠️  Produk tidak ditemukan: ${stmt.match(/WHERE nama='([^']+)'/)?.[1]}`);
    }
  }

  console.log(`\n🎉 Selesai! ${updated} produk berhasil diupdate spesifikasinya.`);

  // Verifikasi
  const [rows] = await conn.execute(
    'SELECT nama, durasi, jarak, kamera, berat FROM products WHERE durasi IS NOT NULL AND durasi != "" LIMIT 10'
  );
  console.log('\n📋 Sample data setelah update:');
  rows.forEach(r => console.log(`  - ${r.nama}: durasi=${r.durasi}, jarak=${r.jarak}, berat=${r.berat}`));

  await conn.end();
}

updateSpecs().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});

