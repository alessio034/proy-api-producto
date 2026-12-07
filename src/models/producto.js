const { DataTypes } = require('sequelize');
const sequelize = require('./conexion');

const Producto = sequelize.define('Producto', {
  nombre: { type: DataTypes.STRING(100) },        // varchar(100)
  precio: { type: DataTypes.DECIMAL(12, 2) },
  descripcion: { type: DataTypes.TEXT },
  cantidad: { type: DataTypes.INTEGER },
});

Producto.sync();   // crea la tabla si no existe ("migra")

module.exports = Producto;