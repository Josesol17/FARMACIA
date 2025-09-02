const express = require('express');
const router = express.Router();
const db = require('../../db');

// Listar ventas
router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT v.id, v.cantidad, v.total, v.fecha,
             c.nombre AS cliente, m.nombre AS medicamento
      FROM ventas v
      JOIN clientes c ON v.cliente_id = c.id
      JOIN medicamentos m ON v.medicamento_id = m.id
      ORDER BY v.fecha DESC
    `);

    // Mantener total como número y enviar la fecha en formato completo ISO
    const ventas = result.rows.map(v => ({
      ...v,
      total: parseFloat(v.total),
      fecha: v.fecha.toISOString() // incluye fecha y hora
    }));

    res.render('encargado/ventas/index', { 
      usuario: req.session.nombreUsuario, 
      ventas 
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al listar ventas');
  }
});

// Formulario nueva venta
router.get('/nueva', async (req, res) => {
  try {
    const clientes = await db.query('SELECT id, nombre FROM clientes ORDER BY nombre');
    const medicamentosRes = await db.query('SELECT id, nombre, precio, stock FROM medicamentos ORDER BY nombre');

    const medicamentos = medicamentosRes.rows.map(m => ({ ...m, precio: parseFloat(m.precio) }));

    res.render('encargado/ventas/nueva', { 
      usuario: req.session.nombreUsuario, 
      clientes: clientes.rows, 
      medicamentos 
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error cargando formulario de nueva venta');
  }
});

// Registrar venta
router.post('/nueva', async (req, res) => {
  let { cliente_id, medicamento_id, cantidad } = req.body;
  cliente_id = parseInt(cliente_id);
  medicamento_id = parseInt(medicamento_id);
  cantidad = parseInt(cantidad);

  if (!cliente_id || !medicamento_id || !cantidad || cantidad <= 0) {
    return res.status(400).send('Datos inválidos');
  }

  try {
    const { rows } = await db.query('SELECT precio, stock FROM medicamentos WHERE id=$1', [medicamento_id]);
    if (!rows.length) return res.status(400).send('Medicamento no encontrado');

    const med = rows[0];
    med.precio = parseFloat(med.precio);

    if (med.stock < cantidad) return res.status(400).send('Stock insuficiente');

    const total = med.precio * cantidad;

    await db.query(
      'INSERT INTO ventas (cliente_id, medicamento_id, cantidad, total, fecha) VALUES ($1,$2,$3,$4,NOW())',
      [cliente_id, medicamento_id, cantidad, total]
    );

    await db.query('UPDATE medicamentos SET stock=stock-$1 WHERE id=$2', [cantidad, medicamento_id]);

    res.redirect('/encargado/ventas');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al registrar venta');
  }
});

module.exports = router;
