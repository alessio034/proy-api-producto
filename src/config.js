// Clave para firmar los tokens. En producción defínela como variable de entorno:
//   JWT_SECRET=una-clave-larga-y-secreta npm run dev
// El valor por defecto es solo para desarrollo.
const JWT_SECRET = process.env.JWT_SECRET || 'clave-de-desarrollo-cambiar';
const JWT_EXPIRA = '2h';   // cuánto dura la sesión

if (!process.env.JWT_SECRET) {
  console.warn('Aviso: JWT_SECRET no está definido, se usa la clave de desarrollo.');
}

module.exports = { JWT_SECRET, JWT_EXPIRA };
