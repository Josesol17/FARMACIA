const express = require('express');
const router = express.Router();
const db = require('../../db');

// ✅ Listar medicamentos
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM medicamentos ORDER BY id');
    res.render('admin/medicamentos/lista', {
      medicamentos: result.rows,
      query: req.query, // Para mostrar alertas
      q: req.query.q || '' // Para búsqueda
    });
  } catch (error) {
    console.error('Error al listar medicamentos:', error);
    res.status(500).send('Error del servidor al listar medicamentos.');
  }
});

// ✅ Búsqueda de medicamentos
router.get('/buscar', async (req, res) => {
  const q = req.query.q || '';

  try {
    const result = await db.query(
      `SELECT * FROM medicamentos WHERE LOWER(nombre) LIKE LOWER($1) ORDER BY id`,
      [`%${q}%`]
    );

    res.render('admin/medicamentos/lista', {
      medicamentos: result.rows,
      query: req.query,
      q
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error en la búsqueda de medicamentos.');
  }
});

// ✅ Formulario para nuevo medicamento
router.get('/nuevo', (req, res) => {
  res.render('admin/medicamentos/nuevo');
});

// ✅ Insertar nuevo medicamento
router.post('/nuevo', async (req, res) => {
  const { nombre, presentacion, precio, stock, vencimiento } = req.body;

  if (!nombre || !presentacion || precio === undefined || stock === undefined) {
    return res.status(400).send('Todos los campos excepto vencimiento son obligatorios.');
  }

  const precioFloat = parseFloat(precio);
  const stockInt = parseInt(stock);

  if (isNaN(precioFloat) || precioFloat < 0) {
    return res.status(400).send('El precio debe ser un número válido y mayor a 0.');
  }

  if (isNaN(stockInt) || stockInt < 0) {
    return res.status(400).send('El stock debe ser un número entero válido y mayor o igual a 0.');
  }

  try {
    await db.query(
      'INSERT INTO medicamentos (nombre, presentacion, precio, stock, vencimiento) VALUES ($1, $2, $3, $4, $5)',
      [nombre.trim(), presentacion.trim(), precioFloat, stockInt, vencimiento || null]
    );
    res.redirect('/admin/medicamentos?success=agregado');
  } catch (error) {
    console.error('Error al insertar medicamento:', error);
    res.status(500).send('Error del servidor al insertar el medicamento.');
  }
});

// ✅ Formulario para editar medicamento
router.get('/editar/:id', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM medicamentos WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).send('Medicamento no encontrado.');
    res.render('admin/medicamentos/editar', { medicamento: result.rows[0] });
  } catch (error) {
    console.error('Error al obtener medicamento:', error);
    res.status(500).send('Error del servidor al cargar el medicamento.');
  }
});

// ✅ Guardar edición de medicamento
router.post('/editar/:id', async (req, res) => {
  const { nombre, presentacion, precio, stock, vencimiento } = req.body;

  const precioFloat = parseFloat(precio);
  const stockInt = parseInt(stock);

  if (!nombre || !presentacion || isNaN(precioFloat) || isNaN(stockInt)) {
    return res.status(400).send('Todos los campos deben ser válidos.');
  }

  try {
    await db.query(
      'UPDATE medicamentos SET nombre=$1, presentacion=$2, precio=$3, stock=$4, vencimiento=$5 WHERE id=$6',
      [nombre.trim(), presentacion.trim(), precioFloat, stockInt, vencimiento || null, req.params.id]
    );
    res.redirect('/admin/medicamentos?success=editado');
  } catch (error) {
    console.error('Error al actualizar medicamento:', error);
    res.status(500).send('Error del servidor al actualizar el medicamento.');
  }
});

// ✅ Eliminar medicamento
router.get('/eliminar/:id', async (req, res) => {
  const id = req.params.id;

  try {
    await db.query('DELETE FROM medicamentos WHERE id = $1', [id]);
    res.redirect('/admin/medicamentos?success=eliminado');
  } catch (error) {
    // Verifica si el error es por clave foránea (ventas registradas)
    if (error.code === '23503') {
      return res.redirect('/admin/medicamentos?error=ventas');
    }
    console.error('Error al eliminar medicamento:', error);
    res.status(500).send('Error del servidor al eliminar el medicamento.');
  }
});

module.exports = router;
