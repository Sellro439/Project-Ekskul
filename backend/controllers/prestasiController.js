import db from '../config/db.js';

// GET /api/prestasi - Ambil semua data prestasi beserta nama ekskul, siswa & kelas
export async function getAllPrestasi(req, res) {
  try {
    const [rows] = await db.query(`
      SELECT
        p.id_prestasi,
        p.id_ekskul,
        p.nisn,
        p.peringkat,
        e.nama_ekskul,
        e.kategori,
        s.nama_lengkap,
        s.kelas
      FROM prestasi p
      INNER JOIN ekskul e ON p.id_ekskul = e.id_ekskul
      INNER JOIN siswa s ON p.nisn = s.nisn
      ORDER BY p.id_prestasi DESC
    `);

    res.status(200).json({
      success: true,
      message: 'Data prestasi berhasil diambil',
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
}

// POST /api/prestasi - Tambah data prestasi baru
export async function createPrestasi(req, res) {
  const { id_ekskul, nisn, peringkat } = req.body;

  if (!id_ekskul || !nisn || !peringkat || !String(peringkat).trim()) {
    return res.status(400).json({
      success: false,
      message: 'Field id_ekskul, nisn, dan peringkat wajib diisi'
    });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO prestasi (id_ekskul, nisn, peringkat)
       VALUES (?, ?, ?)`,
      [id_ekskul, nisn, String(peringkat).trim()]
    );

    res.status(201).json({
      success: true,
      message: 'Data prestasi berhasil disimpan',
      data: {
        id_prestasi: result.insertId,
        id_ekskul,
        nisn,
        peringkat: String(peringkat).trim()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
}

// DELETE /api/prestasi/:id - Hapus data prestasi
export async function deletePrestasi(req, res) {
  const { id } = req.params;

  try {
    const [result] = await db.query(
      'DELETE FROM prestasi WHERE id_prestasi = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Data prestasi tidak ditemukan'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Data prestasi berhasil dihapus'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
}