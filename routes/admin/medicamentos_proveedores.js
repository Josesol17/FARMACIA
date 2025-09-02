const express = require('express');
const router = express.Router();
const db = require('../../db');

// Listar relaciones
router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT mp.id, m.nombre AS medicamento, p.nombre AS proveedor, mp.precio_compra, mp.fecha
      FROM medicamentos_proveedores mp
      JOIN medicamentos m ON mp.medicamento_id = m.id
      JOIN proveedores p ON mp.proveedor_id = p.id
      ORDER BY mp.id
    `);

    // Convertir fecha a objeto Date para poder usar toLocaleString
    const relaciones = result.rows.map(r => ({
      ...r,
      fecha: new Date(r.fecha)
    }));

    res.render('admin/medicamentos_proveedores/index', { relaciones });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al listar relaciones');
  }
});

// Formulario nueva relación
router.get('/nuevo', async (req, res) => {
  try {
    const medicamentos = (await db.query('SELECT * FROM medicamentos ORDER BY nombre')).rows;
    const proveedores = (await db.query('SELECT * FROM proveedores ORDER BY nombre')).rows;

    const relaciones = (await db.query(`
      SELECT mp.id, m.nombre AS medicamento, p.nombre AS proveedor, mp.precio_compra, mp.fecha
      FROM medicamentos_proveedores mp
      JOIN medicamentos m ON mp.medicamento_id = m.id
      JOIN proveedores p ON mp.proveedor_id = p.id
      ORDER BY mp.id
    `)).rows.map(r => ({ ...r, fecha: new Date(r.fecha) }));

    res.render('admin/medicamentos_proveedores/nuevo', { medicamentos, proveedores, relaciones });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al cargar formulario');
  }
});

// Crear nueva relación (fecha y hora boliviana)
router.post('/nuevo', async (req, res) => {
  const { medicamento_id, proveedor_id, precio_compra } = req.body;
  if (!medicamento_id || !proveedor_id || !precio_compra) {
    return res.status(400).send('Todos los campos son obligatorios');
  }

  try {
    await db.query(
      `INSERT INTO medicamentos_proveedores (medicamento_id, proveedor_id, precio_compra, fecha)
       VALUES ($1, $2, $3, NOW() AT TIME ZONE 'America/La_Paz')`,
      [medicamento_id, proveedor_id, precio_compra]
    );
    res.redirect('/admin/medicamentos_proveedores');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al registrar relación');
  }
});

// Eliminar relación
router.get('/eliminar/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM medicamentos_proveedores WHERE id=$1', [req.params.id]);
    res.redirect('/admin/medicamentos_proveedores');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al eliminar relación');
  }
});

module.exports = router;

