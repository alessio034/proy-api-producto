const { DataTypes } = require('sequelize');
const sequelize = require('./conexion');

const Usuario = sequelize.define('Usuario', {
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
  password: { type: DataTypes.STRING(255), allowNull: false },  // se guarda cifrada, nunca en texto plano
});

Usuario.sync();   // crea la tabla si no existe ("migra")

module.exports = Usuario;
