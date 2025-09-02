const express = require('express');
const router = express.Router();
const { Pool } = require('pg');

// Configuración conexión a PostgreSQL
const pool = new Pool({
  user: process.env.DB_USER || 'user',
  host: process.env.DB_HOST || 'db',
  database: process.env.DB_NAME || 'farmacia',
  password: process.env.DB_PASSWORD || 'pass',
  port: 5432,
});

// ===============================
// 📌 Listar proveedores
// ===============================
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM proveedores ORDER BY id ASC');
    res.render('admin/proveedores/lista', { proveedores: result.rows }); // 👈 corregido path
  } catch (error) {
    console.error('Error obteniendo proveedores:', error);
    res.status(500).send('Error al obtener proveedores');
  }
});

// ===============================
// 📌 Formulario nuevo proveedor
// ===============================
router.get('/nuevo', (req, res) => {
  res.render('admin/proveedores/nuevo'); // 👈 corregido path
});

// ===============================
// 📌 Guardar nuevo proveedor
// ===============================
router.post('/nuevo', async (req, res) => {
  const { nombre, contacto, telefono, correo } = req.body;
  try {
    await pool.query(
      'INSERT INTO proveedores (nombre, contacto, telefono, correo) VALUES ($1, $2, $3, $4)',
      [nombre, contacto, telefono, correo]
    );
    res.redirect('/admin/proveedores');
  } catch (error) {
    console.error('Error guardando proveedor:', error);
    res.status(500).send('Error al guardar proveedor');
  }
});

// ===============================
// 📌 Formulario editar proveedor
// ===============================
router.get('/editar/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM proveedores WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).send('Proveedor no encontrado');
    }
    res.render('admin/proveedores/editar', { proveedor: result.rows[0] }); // 👈 corregido path
  } catch (error) {
    console.error('Error obteniendo proveedor:', error);
    res.status(500).send('Error al obtener proveedor');
  }
});

// ===============================
// 📌 Actualizar proveedor
// ===============================
router.post('/editar/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, contacto, telefono, correo } = req.body;
  try {
    await pool.query(
      'UPDATE proveedores SET nombre=$1, contacto=$2, telefono=$3, correo=$4 WHERE id=$5',
      [nombre, contacto, telefono, correo, id]
    );
    res.redirect('/admin/proveedores');
  } catch (error) {
    console.error('Error actualizando proveedor:', error);
    res.status(500).send('Error al actualizar proveedor');
  }
});

// ===============================
// 📌 Eliminar proveedor
// ===============================
router.post('/eliminar/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM proveedores WHERE id = $1', [id]);
    res.redirect('/admin/proveedores');
  } catch (error) {
    console.error('Error eliminando proveedor:', error);
    res.status(500).send('Error al eliminar proveedor');
  }
});

module.exports = router;


