// Lee el archivo .env y deja sus valores en process.env
require('dotenv').config({ quiet: true });

// Si falta alguna variable obligatoria, el servidor no arranca
const obligatorias = ['DB_NAME', 'DB_USER', 'DB_PASSWORD', 'JWT_SECRET'];
const faltan = obligatorias.filter((nombre) => !process.env[nombre]);
if (faltan.length > 0) {
  console.error('Faltan variables en el archivo .env: ' + faltan.join(', '));
  console.error('Copia .env.example como .env y completa tus datos.');
  process.exit(1);
}

module.exports = {
  PORT: process.env.PORT || 3000,
  DB_NAME: process.env.DB_NAME,
  DB_USER: process.env.DB_USER,
  DB_PASSWORD: process.env.DB_PASSWORD,
  DB_HOST: process.env.DB_HOST || 'localhost',
  DB_PORT: process.env.DB_PORT || 5432,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRA: process.env.JWT_EXPIRA || '2h',
};
