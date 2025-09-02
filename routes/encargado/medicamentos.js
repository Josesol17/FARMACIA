const express = require('express');
const router = express.Router();
const db = require('../../db'); // tu conexión a PostgreSQL

// Middleware solo para encargado
function verificarEncargado(req, res, next) {
  if (!req.session.nombreUsuario) return res.redirect('/login');
  if (req.session.rol !== 'encargado') {
    return res.status(403).send('Acceso denegado: Solo encargados');
  }
  next();
}

// Listar todos los medicamentos (solo encargado)
router.get('/', verificarEncargado, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, nombre, presentacion, precio, stock, vencimiento FROM medicamentos ORDER BY nombre'
    );
    res.render('encargado/medicamentos/index', { medicamentos: result.rows, q: '' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al listar medicamentos');
  }
});

// Búsqueda de medicamentos (solo encargado)
router.get('/buscar', verificarEncargado, async (req, res) => {
  try {
    const q = req.query.q || '';
    const result = await db.query(
      'SELECT id, nombre, presentacion, precio, stock, vencimiento FROM medicamentos WHERE nombre ILIKE $1 ORDER BY nombre',
      [`%${q}%`]
    );
    res.render('encargado/medicamentos/index', { medicamentos: result.rows, q });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al buscar medicamentos');
  }
});

module.exports = router;

