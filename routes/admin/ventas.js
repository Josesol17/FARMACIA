const express = require('express');
const router = express.Router();
const db = require('../../db'); // Ajusta según tu conexión

// ============================
// 📌 LISTAR HISTORIAL DE VENTAS
// ============================
router.get('/', async (req, res) => {
  try {
    const ventas = await db.query(`
      SELECT v.id, c.nombre AS cliente, m.nombre AS medicamento, v.cantidad, v.total, v.fecha
      FROM ventas v
      JOIN clientes c ON v.cliente_id = c.id
      JOIN medicamentos m ON v.medicamento_id = m.id
      ORDER BY v.fecha DESC
    `);

    res.render('admin/ventas/index', { ventas: ventas.rows });
  } catch (err) {
    console.error('Error al listar ventas:', err);
    res.status(500).send('Error al listar ventas');
  }
});

// ============================
// 📌 FORMULARIO NUEVA VENTA
// ============================
router.get('/nueva', async (req, res) => {
  try {
    const clientes = await db.query('SELECT id, nombre FROM clientes ORDER BY nombre');
    const medicamentos = await db.query('SELECT id, nombre, precio, stock FROM medicamentos ORDER BY nombre');

    res.render('admin/ventas/nueva', {
      clientes: clientes.rows,
      medicamentos: medicamentos.rows
    });
  } catch (err) {
    console.error('Error cargando formulario de venta:', err);
    res.status(500).send('Error cargando formulario de venta');
  }
});

// ============================
// 📌 PROCESAR NUEVA VENTA
// ============================
router.post('/nueva', async (req, res) => {
  try {
    const { cliente_id, medicamento_id, cantidad } = req.body;

    // Validar datos
    if (!cliente_id || !medicamento_id || !cantidad || cantidad <= 0) {
      return res.status(400).send('Datos incompletos o inválidos');
    }

    // Obtener precio y stock del medicamento
    const medResult = await db.query('SELECT precio, stock FROM medicamentos WHERE id = $1', [medicamento_id]);
    if (medResult.rows.length === 0) return res.status(400).send('Medicamento no encontrado');

    const medicamento = medResult.rows[0];
    if (cantidad > medicamento.stock) return res.status(400).send('Stock insuficiente');

    const total = medicamento.precio * cantidad;

    // Insertar venta
    await db.query(
      'INSERT INTO ventas (cliente_id, medicamento_id, cantidad, total, fecha) VALUES ($1, $2, $3, $4, NOW())',
      [cliente_id, medicamento_id, cantidad, total]
    );

    // Actualizar stock
    await db.query('UPDATE medicamentos SET stock = stock - $1 WHERE id = $2', [cantidad, medicamento_id]);

    res.redirect('/admin/ventas'); // Redirige al historial
  } catch (err) {
    console.error('Error registrando venta:', err);
    res.status(500).send('Error registrando venta');
  }
});

module.exports = router;
