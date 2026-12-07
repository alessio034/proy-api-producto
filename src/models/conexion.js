const { Sequelize } = require('sequelize');
const config = require('../config');   // los datos vienen del archivo .env

const sequelize = new Sequelize(config.DB_NAME, config.DB_USER, config.DB_PASSWORD, {
  host: config.DB_HOST,
  port: config.DB_PORT,
  dialect: 'postgres',
});

async function testConexion() {
  try {
    await sequelize.authenticate();
    console.log('Conexión correcta a BD');
  } catch (error) {
    console.error('Error de conexión a base de datos:', error);
  }
}
testConexion();

module.exports = sequelize;
