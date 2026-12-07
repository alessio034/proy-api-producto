const jwt = require('jsonwebtoken');
const Usuario = require('../models/usuario');
const { verificarPassword } = require('../utils/password');
const { JWT_SECRET, JWT_EXPIRA } = require('../config');

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ mensaje: 'Email y contraseña son obligatorios' });
  }

  const usuario = await Usuario.findOne({ where: { email } });

  // Mismo mensaje si no existe el email o si la contraseña es incorrecta,
  // así no se revela qué emails están registrados
  if (!usuario || !verificarPassword(password, usuario.password)) {
    return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' });
  }

  const token = jwt.sign(
    { id: usuario.id, nombre: usuario.nombre, email: usuario.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRA }
  );

  return res.json({
    mensaje: 'Bienvenido ' + usuario.nombre,
    token,
    usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email },
  });
}

module.exports = { login };
