const express = require('express');
const router = express.Router();
const db = require('../../db');

// ✅ Listar clientes
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM clientes ORDER BY id DESC');
    res.render('admin/clientes/index', { 
      clientes: result.rows, 
      query: req.query, // <-- Para usar alertas en la vista
      q: req.query.q || ''
    });
  } catch (err) {
    console.error('Error al listar clientes:', err);
    res.status(500).send('Error al listar clientes');
  }
});

// ✅ Búsqueda de clientes
router.get('/buscar', async (req, res) => {
  const q = req.query.q ? req.query.q.trim() : '';
  let clientes = [];

  try {
    if (q) {
      const result = await db.query(
        'SELECT * FROM clientes WHERE nombre ILIKE $1 OR correo ILIKE $1 OR telefono ILIKE $1 ORDER BY id DESC',
        [`%${q}%`]
      );
      clientes = result.rows;
    } else {
      const result = await db.query('SELECT * FROM clientes ORDER BY id DESC');
      clientes = result.rows;
    }

    res.render('admin/clientes/index', { 
      clientes, 
      query: req.query, // <-- Para alertas
      q 
    });
  } catch (error) {
    console.error('Error en la búsqueda de clientes:', error);
    res.status(500).send('Error en la búsqueda de clientes');
  }
});

// ✅ Mostrar formulario de nuevo cliente
router.get('/nuevo', (req, res) => {
  res.render('admin/clientes/nuevo');
});

// ✅ Crear cliente
router.post('/nuevo', async (req, res) => {
  const { nombre, correo, telefono } = req.body;
  if (!nombre || !correo || !telefono) {
    return res.status(400).send('Todos los campos son obligatorios.');
  }
  try {
    await db.query(
      'INSERT INTO clientes (nombre, correo, telefono) VALUES ($1, $2, $3)',
      [nombre.trim(), correo.trim(), telefono.trim()]
    );
    res.redirect('/admin/clientes?success=creado');
  } catch (error) {
    console.error('Error al crear cliente:', error);
    res.status(500).send('Error al crear cliente');
  }
});

// ✅ Mostrar formulario para editar cliente
router.get('/editar/:id', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM clientes WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).send('Cliente no encontrado');
    res.render('admin/clientes/editar', { cliente: result.rows[0] });
  } catch (error) {
    console.error('Error al obtener cliente:', error);
    res.status(500).send('Error al obtener cliente');
  }
});

// ✅ Guardar edición de cliente
router.post('/editar/:id', async (req, res) => {
  const { nombre, correo, telefono } = req.body;
  if (!nombre || !correo || !telefono) {
    return res.status(400).send('Todos los campos son obligatorios.');
  }
  try {
    await db.query(
      'UPDATE clientes SET nombre=$1, correo=$2, telefono=$3 WHERE id=$4',
      [nombre.trim(), correo.trim(), telefono.trim(), req.params.id]
    );
    res.redirect('/admin/clientes?success=editado');
  } catch (error) {
    console.error('Error al actualizar cliente:', error);
    res.status(500).send('Error al actualizar cliente');
  }
});

// ✅ Eliminar cliente
router.get('/eliminar/:id', async (req, res) => {
  const id = req.params.id;

  try {
    await db.query('DELETE FROM clientes WHERE id=$1', [id]);
    res.redirect('/admin/clientes?success=eliminado');
  } catch (error) {
    // Manejo de relación con ventas (FK)
    if (error.code === '23503') {
      return res.redirect('/admin/clientes?error=ventas');
    }
    console.error('Error al eliminar cliente:', error);
    res.status(500).send('Error al eliminar cliente');
  }
});

module.exports = router;



