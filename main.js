const express = require('express');
const session = require('express-session');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config();

// ============================
// Conexión PostgreSQL
// ============================
const pool = new Pool({
  user: process.env.DB_USER || 'user',
  host: process.env.DB_HOST || 'db',
  database: process.env.DB_NAME || 'farmacia',
  password: process.env.DB_PASSWORD || 'pass',
  port: 5432,
});

// ============================
// App y middlewares
// ============================
const app = express();
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: 'mi_secreto_seguro',
  resave: false,
  saveUninitialized: false
}));

// Variables de sesión para vistas
app.use((req, res, next) => {
  res.locals.usuario = req.session.nombreUsuario || null;
  res.locals.rol = req.session.rol || null;
  next();
});

// Archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ============================
// Middlewares de autenticación y roles
// ============================
function verificarLogin(req, res, next) {
  if (!req.session.nombreUsuario) return res.redirect('/login');
  next();
}

function isAdmin(req, res, next) {
  if (req.session.rol === 'admin') return next();
  return res.status(403).send('Acceso denegado: Solo administradores');
}

function isEncargado(req, res, next) {
  if (req.session.rol === 'encargado') return next();
  return res.status(403).send('Acceso denegado: Solo encargados');
}

// Redirección por rol al entrar a "/"
function redirectByRole(req, res) {
  if (req.session.rol === 'admin') return res.redirect('/admin/dashboard');
  if (req.session.rol === 'encargado') return res.redirect('/encargado/dashboard');
  res.redirect('/login');
}

// ============================
// Rutas
// ============================



// Auth
const authRoutes = require('./routes/auth');
app.use('/', authRoutes); // /login, /registro, /logout


// Correcto: solo una línea, importa y usa el router
const adminRoutes = require('./routes/admin'); // index.js dentro de /admin
app.use('/admin', adminRoutes);



// Encargado (puedes crear un index.js también para encargado)
// Encargado
const encargadoRoutes = require('./routes/encargado');
app.use('/encargado', encargadoRoutes);


// Ruta principal
app.get('/', verificarLogin, redirectByRole);

// ============================
// Servidor
// ============================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));

