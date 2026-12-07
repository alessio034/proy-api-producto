const crypto = require('crypto');

// Cifra la contraseña con scrypt (incluido en Node). Se guarda como "sal:hash".
function cifrarPassword(password) {
  const sal = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, sal, 64).toString('hex');
  return sal + ':' + hash;
}

// Comprueba si la contraseña escrita coincide con la guardada
function verificarPassword(password, guardada) {
  const [sal, hash] = guardada.split(':');
  if (!sal || !hash) return false;
  const hashEscrito = crypto.scryptSync(password, sal, 64);
  const hashGuardado = Buffer.from(hash, 'hex');
  // timingSafeEqual compara en tiempo constante (evita ataques de tiempo)
  return hashGuardado.length === hashEscrito.length &&
    crypto.timingSafeEqual(hashGuardado, hashEscrito);
}

module.exports = { cifrarPassword, verificarPassword };
