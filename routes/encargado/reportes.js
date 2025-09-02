// routes/encargado/reportes.js
const express = require('express');
const router = express.Router();
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER || 'user',
  host: process.env.DB_HOST || 'db',
  database: process.env.DB_NAME || 'farmacia',
  password: process.env.DB_PASSWORD || 'pass',
  port: 5432,
});

// Listar reporte de ventas para encargado con filtro por periodo
router.get('/', async (req, res) => {
  try {
    const periodo = req.query.periodo || 'dia'; // por defecto 'dia'
    let filtroFecha = '';

    if (periodo === 'dia') {
      filtroFecha = "WHERE v.fecha >= CURRENT_DATE";
    } else if (periodo === 'semana') {
      filtroFecha = "WHERE v.fecha >= CURRENT_DATE - INTERVAL '7 days'";
    } else if (periodo === 'mes') {
      filtroFecha = "WHERE v.fecha >= CURRENT_DATE - INTERVAL '1 month'";
    }

    const result = await pool.query(`
      SELECT v.id, m.nombre AS medicamento, v.cantidad, v.total, v.fecha
      FROM ventas v
      JOIN medicamentos m ON v.medicamento_id = m.id
      ${filtroFecha}
      ORDER BY v.fecha DESC
    `);

    const ventas = result.rows.map(v => ({
      ...v,
      total: parseFloat(v.total),
      fecha: v.fecha instanceof Date ? v.fecha.toISOString().split('T')[0] : v.fecha
    }));

    const totalGeneral = ventas.reduce((sum, v) => sum + (v.total || 0), 0);

    // Renderizamos la vista del encargado
    res.render('encargado/reportes/index', { ventas, totalGeneral, periodo });
  } catch (err) {
    console.error('Error cargando reporte de ventas:', err);
    res.render('encargado/reportes/index', { ventas: [], totalGeneral: 0, periodo: 'dia' });
  }
});

module.exports = router;
