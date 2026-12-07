// Código compartido por index.html y usuarios.html para manejar la sesión.

// Sin token no se puede entrar: ir al login
if (!localStorage.getItem('token')) {
  location.href = 'login.html';
}

function cerrarSesion() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  location.href = 'login.html';
}

// fetch que agrega el token y, si el servidor responde 401, cierra la sesión
async function peticion(url, opciones = {}) {
  const res = await fetch(url, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + localStorage.getItem('token'),
    },
  });
  const datos = await res.json().catch(() => null);
  if (res.status === 401) {
    cerrarSesion();
    throw new Error('Sesión expirada');
  }
  if (!res.ok) throw new Error(datos?.mensaje || 'Error ' + res.status);
  return datos;
}

// Muestra el nombre del usuario y el botón "Salir" en el header
document.addEventListener('DOMContentLoaded', () => {
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');
  const caja = document.createElement('div');
  caja.className = 'sesion';
  caja.innerHTML = '<span></span> <button type="button">Salir</button>';
  caja.querySelector('span').textContent = usuario.nombre || '';
  caja.querySelector('button').addEventListener('click', cerrarSesion);
  document.querySelector('header').appendChild(caja);
});
