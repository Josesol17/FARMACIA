const express = require('express');
const router = express.Router();
const { verificarLogin, isEncargado } = require('../../middlewares/auth');

// Sub-routers
router.use('/ventas', verificarLogin, isEncargado, require('./ventas'));
router.use('/clientes', verificarLogin, isEncargado, require('./clientes'));
router.use('/medicamentos', verificarLogin, isEncargado, require('./medicamentos'));
router.use('/reportes', verificarLogin, isEncargado, require('./reportes')); // opcional

// Dashboard Encargado
router.get('/dashboard', verificarLogin, isEncargado, async (req, res) => {
  const db = require('../../db');
  try {
    const [ventasRes, medicamentosRes, clientesRes] = await Promise.all([
      db.query('SELECT * FROM ventas'),
      db.query('SELECT * FROM medicamentos'),
      db.query('SELECT * FROM clientes')
    ]);

    res.render('encargado/dashboard', {
      usuario: req.session.nombreUsuario || 'Invitado',
      ventas: ventasRes.rows,
      medicamentos: medicamentosRes.rows,
      clientes: clientesRes.rows
    });

  } catch (err) {
    console.error('Error cargando dashboard encargado:', err);
    res.render('encargado/dashboard', {
      usuario: req.session.nombreUsuario || 'Invitado',
      ventas: [],
      medicamentos: [],
      clientes: []
    });
  }
});

// Redirigir /encargado → dashboard
router.get('/', verificarLogin, isEncargado, (req, res) => res.redirect('/encargado/dashboard'));

module.exports = router;



