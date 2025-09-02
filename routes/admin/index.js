const express = require('express');
const router = express.Router();
const { verificarLogin, isAdmin } = require('../../middlewares/auth');
const pool = require('../../db');

// Sub-routers
router.use('/ventas', verificarLogin, isAdmin, require('./ventas'));
router.use('/clientes', verificarLogin, isAdmin, require('./clientes'));
router.use('/medicamentos', verificarLogin, isAdmin, require('./medicamentos'));
router.use('/medicamentos_proveedores', verificarLogin, isAdmin, require('./medicamentos_proveedores'));
router.use('/proveedores', verificarLogin, isAdmin, require('./proveedores'));
router.use('/reportes', verificarLogin, isAdmin, require('./reportes'));

// Dashboard Admin
router.get('/dashboard', verificarLogin, isAdmin, async (req, res) => {
  try {
    const [ventas, medicamentos, clientes, proveedores, medicamentos_proveedores] = await Promise.all([
      pool.query('SELECT * FROM ventas'),
      pool.query('SELECT * FROM medicamentos'),
      pool.query('SELECT * FROM clientes'),
      pool.query('SELECT * FROM proveedores'),
      pool.query(`
        SELECT mp.id, m.nombre AS medicamento, p.nombre AS proveedor, mp.precio_compra, mp.fecha
        FROM medicamentos_proveedores mp
        JOIN medicamentos m ON mp.medicamento_id = m.id
        JOIN proveedores p ON mp.proveedor_id = p.id
        ORDER BY mp.id
      `)
    ]);

    res.render('admin/dashboard', {
      usuario: req.session.nombreUsuario || 'Invitado',
      ventas: ventas.rows,
      medicamentos: medicamentos.rows,
      clientes: clientes.rows,
      proveedores: proveedores.rows,
      medicamentos_proveedores: medicamentos_proveedores.rows
    });

  } catch (err) {
    console.error('Error cargando dashboard admin:', err);
    res.render('admin/dashboard', {
      usuario: req.session.nombreUsuario || 'Invitado',
      ventas: [],
      medicamentos: [],
      clientes: [],
      proveedores: [],
      medicamentos_proveedores: []
    });
  }
});

// Redirigir /admin → dashboard
router.get('/', verificarLogin, isAdmin, (req, res) => res.redirect('/admin/dashboard'));

module.exports = router;

