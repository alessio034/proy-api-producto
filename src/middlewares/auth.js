const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config');

// Revisa que la petición traiga el header:  Authorization: Bearer <token>
function verificarToken(req, res, next) {
  const header = req.headers.authorization || '';
  const [tipo, token] = header.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensaje: 'Debes iniciar sesión' });
  }

  try {
    req.usuario = jwt.verify(token, JWT_SECRET);   // datos del usuario logueado
    next();
  } catch (error) {
    return res.status(401).json({ mensaje: 'Sesión inválida o expirada' });
  }
}

module.exports = verificarToken;
