const Producto = require('../models/producto');

async function listarProducto(req, res) {
  const productos = await Producto.findAll();
  return res.json(productos);
}

async function guardarProducto(req, res) {
  const datos = req.body;             // lo que llega en el body (JSON)
  await Producto.create(datos);
  return res.json({ mensaje: 'Producto guardado' });
}

async function mostrarProducto(req, res) {
  const id = req.params.id;           // el :id de la URL
  const producto = await Producto.findByPk(id);   // buscar por llave primaria
  return res.json(producto);          // si no existe, devuelve null
}
async function modificarProducto(req, res) {
  const id = req.params.id;
  const datos = req.body;
  const producto = await Producto.findByPk(id);
  if (!producto) {
    return res.status(404).json({ mensaje: 'Producto no encontrado' });
  }
  await producto.update(datos);       // actualiza solo los campos que llegan
  return res.json({ mensaje: 'Producto modificado' });
}

async function eliminarProducto(req, res) {
  const id = req.params.id;
  const producto = await Producto.findByPk(id);
  if (!producto) {
    return res.status(404).json({ mensaje: 'Producto no encontrado' });
  }
  await producto.destroy();           // borra el registro de la tabla
  return res.json({ mensaje: 'Producto eliminado' });
}

module.exports = {
  listarProducto,
  guardarProducto,
  mostrarProducto,
  modificarProducto,
  eliminarProducto,
};