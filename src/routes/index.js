const express = require('express');
const routes = express.Router();
const productoController = require('../controllers/producto.controller');
const usuarioController = require('../controllers/usuario.controller');
const authController = require('../controllers/auth.controller');
const verificarToken = require('../middlewares/auth');

// ---- Rutas públicas (no necesitan token) ----
routes.post('/login', authController.login);
routes.post('/usuario', usuarioController.guardarUsuario);   // registro

// ---- Rutas protegidas (necesitan "Authorization: Bearer <token>") ----
routes.get('/producto', verificarToken, productoController.listarProducto);
routes.post('/producto', verificarToken, productoController.guardarProducto);
routes.get('/producto/:id', verificarToken, productoController.mostrarProducto);
routes.put('/producto/:id', verificarToken, productoController.modificarProducto);
routes.delete('/producto/:id', verificarToken, productoController.eliminarProducto);

routes.get('/usuario', verificarToken, usuarioController.listarUsuario);
routes.get('/usuario/:id', verificarToken, usuarioController.mostrarUsuario);
routes.put('/usuario/:id', verificarToken, usuarioController.modificarUsuario);
routes.delete('/usuario/:id', verificarToken, usuarioController.eliminarUsuario);

module.exports = routes;
