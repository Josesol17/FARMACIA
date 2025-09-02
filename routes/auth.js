const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const pool = require('../db');

// Mostrar login
router.get('/login', (req, res) => {
  res.render('login', { error: null, layout: false });
});

// Procesar login
router.post('/login', async (req, res) => {
  const { usuario, password } = req.body;
  try {
    const result = await pool.query(
      'SELECT * FROM usuarios WHERE nombre_usuario = $1',
      [usuario]
    );
    if (result.rows.length === 0) {
      return res.render('login', { error: 'Usuario no encontrado', layout: false });
    }
    const user = result.rows[0];
    const passCorrecta = await bcrypt.compare(password, user.contraseña);
    if (!passCorrecta) {
      return res.render('login', { error: 'Contraseña incorrecta', layout: false });
    }

    // Guardar sesión
    req.session.nombreUsuario = user.nombre_usuario;
    req.session.rol = user.rol;

    // Redirigir según rol
    if (user.rol === 'admin') return res.redirect('/admin/dashboard');
    if (user.rol === 'encargado') return res.redirect('/encargado/dashboard');

    return res.render('login', { error: 'Rol no reconocido', layout: false });
  } catch (err) {
    console.error(err);
    return res.render('login', { error: 'Error inesperado', layout: false });
  }
});

// Mostrar formulario de registro
router.get('/registro', (req, res) => {
  res.render('registro', { error: null, layout: false });
});

// Procesar registro de usuario
router.post('/registro', async (req, res) => {
  const { usuario, password, rol } = req.body;
  if (!usuario || !password || !rol) {
    return res.render('registro', { error: 'Todos los campos son obligatorios', layout: false });
  }

  try {
    // Verificar si el usuario ya existe
    const existingUser = await pool.query(
      'SELECT * FROM usuarios WHERE nombre_usuario = $1',
      [usuario]
    );
    if (existingUser.rows.length > 0) {
      return res.render('registro', { error: 'El usuario ya existe', layout: false });
    }

    // Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insertar usuario en la base de datos
    await pool.query(
      'INSERT INTO usuarios (nombre_usuario, contraseña, rol) VALUES ($1, $2, $3)',
      [usuario, hashedPassword, rol]
    );

    // Redirigir al login
    res.redirect('/login');
  } catch (err) {
    console.error(err);
    res.render('registro', { error: 'Error al registrar usuario', layout: false });
  }
});

// Logout
router.get('/logout', (req, res) => {
  if (req.session) {
    req.session.destroy(err => {
      if (err) {
        console.error(err);
        return res.status(500).send('Error al cerrar sesión');
      } else {
        res.redirect('/login');
      }
    });
  } else {
    res.redirect('/login');
  }
});

module.exports = router;


