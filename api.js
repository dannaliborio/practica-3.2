// Este archivo solo se encarga de hacer peticiones a la API y devolverlas en JSON

const BASE_URL = 'https://jsonplaceholder.typicode.com'; // URL base de la API que usaremos

// Función para obtener los usuarios de la API
export async function obtenerUsuarios() {

    // Hacemos la petición a la API para obtener los usuarios
  const respuesta = await fetch(`${BASE_URL}/users`); 

  // Si la respuesta es incorrecta, lanzamos un error
  if (!respuesta.ok) {
    throw new Error(`HTTP ${respuesta.status}`);
  }

  // Si la respuesta es correcta, la pasaremos a JSON y la devolvemos
  return await respuesta.json();
}

// Obtenemos posts de un usuario específico por su ID
export async function obtenerPostsDeUsuario(userId) {

  const res = await fetch(`${BASE_URL}/posts?userId=${userId}`);

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  return res.json();
}