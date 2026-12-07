const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('bd_productos_api', 'postgres', 'postgres', {
  host: 'localhost',
  port: 5432,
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