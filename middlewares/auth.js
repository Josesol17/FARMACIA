function verificarLogin(req, res, next) {
  if (req.session && req.session.nombreUsuario) {
    return next();
  }
  res.redirect('/login');
}

function isAdmin(req, res, next) {
  if (req.session.rol === 'admin') return next();
  res.status(403).send('Acceso denegado: solo administradores');
}

function isEncargado(req, res, next) {
  if (req.session.rol === 'encargado') return next();
  res.status(403).send('Acceso denegado: solo encargados');
}

module.exports = { verificarLogin, isAdmin, isEncargado };

