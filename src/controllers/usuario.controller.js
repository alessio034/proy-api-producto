const Usuario = require('../models/usuario');
const { cifrarPassword } = require('../utils/password');

// Nunca devolvemos la contraseña al cliente
const sinPassword = { attributes: { exclude: ['password'] } };

function manejarError(error, res) {
  if (error.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({ mensaje: 'El email ya está registrado' });
  }
  if (error.name === 'SequelizeValidationError') {
    return res.status(400).json({ mensaje: 'Faltan datos obligatorios' });
  }
  console.error(error);
  return res.status(500).json({ mensaje: 'Error en el servidor' });
}

async function listarUsuario(req, res) {
  const usuarios = await Usuario.findAll(sinPassword);
  return res.json(usuarios);
}

async function guardarUsuario(req, res) {
  const { nombre, email, password } = req.body;
  if (!password) {
    return res.status(400).json({ mensaje: 'La contraseña es obligatoria' });
  }
  try {
    await Usuario.create({ nombre, email, password: cifrarPassword(password) });
    return res.json({ mensaje: 'Usuario guardado' });
  } catch (error) {
    return manejarError(error, res);
  }
}

async function mostrarUsuario(req, res) {
  const id = req.params.id;
  const usuario = await Usuario.findByPk(id, sinPassword);
  if (!usuario) {
    return res.status(404).json({ mensaje: 'Usuario no encontrado' });
  }
  return res.json(usuario);
}

async function modificarUsuario(req, res) {
  const id = req.params.id;
  const usuario = await Usuario.findByPk(id);
  if (!usuario) {
    return res.status(404).json({ mensaje: 'Usuario no encontrado' });
  }
  const { nombre, email, password } = req.body;
  const datos = { nombre, email };
  if (password) {
    datos.password = cifrarPassword(password);   // solo se cambia si llega una nueva
  }
  try {
    await usuario.update(datos);
    return res.json({ mensaje: 'Usuario modificado' });
  } catch (error) {
    return manejarError(error, res);
  }
}

async function eliminarUsuario(req, res) {
  const id = req.params.id;
  const usuario = await Usuario.findByPk(id);
  if (!usuario) {
    return res.status(404).json({ mensaje: 'Usuario no encontrado' });
  }
  await usuario.destroy();
  return res.json({ mensaje: 'Usuario eliminado' });
}

module.exports = {
  listarUsuario,
  guardarUsuario,
  mostrarUsuario,
  modificarUsuario,
  eliminarUsuario,
};
