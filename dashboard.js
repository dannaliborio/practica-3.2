// Este archivo se encarga de la lógica del dashboard, renderizar usuarios y manejar eventos

// Importamos funciones del archivo api.js para obtener usuarios y sus posts
import { obtenerUsuarios, obtenerPostsDeUsuario } from './api.js';

// Referencias a elementos del HTML que usaremos para mostrar datos, estados y el spinner
const contenedor = document.getElementById('contenedor-usuarios');
const spinner    = document.getElementById('spinner');
const estado     = document.getElementById('estado');

// Función para mostrar mensajes de estado al usuario (solicitando, cargado, error)
function mostrarEstado(msg, tipo = 'info') {
  // si es mensaje de carga, añadir icono y puntos animados
  if (msg.toLowerCase().includes('cargando datos')) {
    estado.innerHTML = `<span class="icono-spinner">⏳</span> ${msg}<span class="dots"></span>`;
    estado.className = `estado-${tipo}`;
    iniciarAnimacionPuntosEstado();
  } else {
    estado.textContent = msg;
    estado.className = `estado-${tipo}`;
    detenerAnimacionPuntosEstado();
  }
}

// Función para crear tarjeta de usuario con su info y botón para cargar sus posts
function renderizarTarjeta(usuario) {

  const card = document.createElement('article');
  card.className = 'tarjeta-usuario';

  // Rellenamos tarjeta con nombre, email, web y botón para cargar posts (datos obtenidos de la API)
  card.innerHTML = `
  <h3>${usuario.name}</h3>

  <div class="info-usuario">
    <p>📧 ${usuario.email}</p>
    <p>🌐 ${usuario.website}</p>
  </div>

  <button class='btn-posts' data-id='${usuario.id}'>
    Ver publicaciones
  </button>

  <div class='posts-container' hidden></div>
`;

  const boton = card.querySelector('.btn-posts');
const postsDiv = card.querySelector('.posts-container');
const infoUsuario = card.querySelector('.info-usuario');

boton.addEventListener('click', async () => {

  if (!postsDiv.hidden) {

    // OCULTAR POSTS
    postsDiv.hidden = true;
    infoUsuario.hidden = false;
    boton.textContent = "Ver publicaciones";
    return;

  }

  // MOSTRAR POSTS
  infoUsuario.hidden = true;
  postsDiv.hidden = false;
  boton.textContent = "Ocultar";

  postsDiv.innerHTML = '<em>Cargando posts...</em>';

  try {

    const posts = await obtenerPostsDeUsuario(usuario.id);

    postsDiv.innerHTML = posts
      .slice(0,3)
      .map(p => `<p><strong>${p.title}</strong></p>`)
      .join('');

  } catch (err) {

    postsDiv.innerHTML = `<span class='error'>Error: ${err.message}</span>`;

  }

});

  return card;
}

// animación de puntos suspensivos en estado de header
let estadoInterval;
function iniciarAnimacionPuntosEstado() {
  const dotsEl = document.querySelector('#estado .dots');
  if (!dotsEl) return;
  let count = 0;
  estadoInterval = setInterval(() => {
    count = (count + 1) % 4; // 0..3
    dotsEl.textContent = '.'.repeat(count);
  }, 500);
}
function detenerAnimacionPuntosEstado() {
  clearInterval(estadoInterval);
  const dotsEl = document.querySelector('#estado .dots');
  if (dotsEl) dotsEl.textContent = '';
}

document.getElementById('btnCargar').addEventListener('click', async () => {

  // mostrar texto de carga en la zona de estado con icono y puntos
  mostrarEstado('Cargando datos', 'info');

  contenedor.innerHTML = '';


  try {

    const usuarios = await obtenerUsuarios();

    // simular un retardo de carga de 2 segundos
    await new Promise(res => setTimeout(res, 2000));

    usuarios.forEach(u => 
      contenedor.appendChild(renderizarTarjeta(u))
    );

    mostrarEstado(`${usuarios.length} usuarios cargados`, 'ok');
    // el spinner se oculta y el texto actualizado en finally


    // Si hay error en la petición, se muestra al usuario
  } catch (err) {

    mostrarEstado(`Error: ${err.message}`, 'error');

  } finally {

    // Se ejecuta siempre: detener animación de puntos
    detenerAnimacionPuntosEstado();

  }

});

// Este input permite filtrar usuarios
const inputBusqueda = document.getElementById('busqueda');

inputBusqueda.addEventListener('input', () => {

  const texto = inputBusqueda.value.toLowerCase();

  const tarjetas = document.querySelectorAll('.tarjeta-usuario');

  tarjetas.forEach(card => {

    const nombre = card.querySelector('h3').textContent.toLowerCase();

    if (nombre.includes(texto)) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }

  });

});

// Este botón limpia los usuarios de dashboard, el buscador y mensajes de estado
const btnLimpiar = document.getElementById('btnLimpiar');

btnLimpiar.addEventListener('click', () => {

  contenedor.innerHTML = '';
  inputBusqueda.value = '';
  estado.textContent = '';

});