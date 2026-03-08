/**
 * Configuración centralizada de la API
 * Este archivo contiene la URL base y funciones comunes para las peticiones HTTP
 */

// URL base de la API del backend
const API_URL = 'http://localhost:3000/api';

/**
 * Función auxiliar para hacer peticiones HTTP
 * @param {string} endpoint - La ruta de la API (sin la URL base)
 * @param {string} method - Método HTTP (GET, POST, PUT, DELETE)
 * @param {object} body - Datos a enviar (solo para POST y PUT)
 * @returns {Promise} Promesa con la respuesta del servidor
 */
async function fetchAPI(endpoint, method = 'GET', body = null) {
  const options = {
    method: method,
    headers: {
      'Content-Type': 'application/json'
    }
  };

  // Si hay body, lo agregamos a las opciones
  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, options);
    
    // Intentar parsear como JSON
    let data;
    try {
      data = await response.json();
    } catch (e) {
      // Si no es JSON válido, retornar el texto
      data = { message: await response.text() };
    }

    // Si la respuesta no es exitosa (status 200-299)
    if (!response.ok) {
      const errorMessage = data.message || data.error || 'Error en la petición';
      throw new Error(errorMessage);
    }

    return data;
  } catch (error) {
    console.error('Error en fetchAPI:', error);
    throw error;
  }
}

/**
 * Obtener datos del usuario almacenado en localStorage
 * @returns {object} Objeto con id, rol y usuario del usuario autenticado
 */
function getUsuarioActual() {
  const usuario = localStorage.getItem('usuario');
  return usuario ? JSON.parse(usuario) : null;
}

/**
 * Guardar datos del usuario en localStorage
 * @param {object} usuario - Objeto con id, rol y usuario
 */
function guardarUsuario(usuario) {
  localStorage.setItem('usuario', JSON.stringify(usuario));
}

/**
 * Eliminar datos de sesión del usuario
 */
function cerrarSesion() {
  localStorage.removeItem('usuario');
  window.location.href = 'login.html';
}

/**
 * Validar que el usuario esté autenticado
 * Si no está autenticado, redirige a login.html
 * @returns {boolean} True si está autenticado
 */
function validarSesion() {
  const usuario = getUsuarioActual();
  if (!usuario) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}
