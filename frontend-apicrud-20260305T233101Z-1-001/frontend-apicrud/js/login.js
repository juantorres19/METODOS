/**
 * SCRIPT DE LOGIN
 * Maneja la autenticación de usuarios en el sistema
 * 
 * Flujo:
 * 1. El usuario ingresa usuario y contraseña
 * 2. Se validan los campos
 * 3. Se envía POST a /api/login
 * 4. Si tiene éxito, se guarda en localStorage y se redirige al dashboard
 */

// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function () {
  // Obtener los elementos del formulario
  const usuarioInput = document.getElementById('userForm');
  const passwordInput = document.getElementById('passwordForm');
  const loginBtn = document.getElementById('loginBtn');

  // Evento al hacer click en el botón de login
  loginBtn.addEventListener('click', async function (e) {
    e.preventDefault(); // Prevenir el comportamiento por defecto del botón

    // Obtener los valores del formulario
    const usuario = usuarioInput.value.trim();
    const contrasena = passwordInput.value.trim();

    // Validaciones básicas
    if (!usuario) {
      alert('Por favor ingresa tu usuario');
      usuarioInput.focus();
      return;
    }

    if (!contrasena) {
      alert('Por favor ingresa tu contraseña');
      passwordInput.focus();
      return;
    }

    // Deshabilitar botón mientras se procesa la petición
    loginBtn.disabled = true;
    loginBtn.textContent = 'Iniciando sesión...';

    try {
      // Llamar a la API de login
      const respuesta = await fetchAPI('/login', 'POST', {
        usuario: usuario,
        contrasena: contrasena
      });

      console.log('Login exitoso:', respuesta);

      // Validar que la respuesta tiene los datos necesarios
      if (!respuesta.id || !respuesta.rol || !respuesta.usuario) {
        throw new Error('Respuesta inválida del servidor');
      }

      // Guardar los datos del usuario en localStorage
      guardarUsuario({
        id: respuesta.id,
        rol: respuesta.rol,
        usuario: respuesta.usuario
      });

      // Mostrar mensaje de éxito
      alert('¡Bienvenido ' + respuesta.usuario + '!');

      // Redirigir al dashboard
      window.location.href = 'index.html';

    } catch (error) {
      // Si hay error, mostrar mensaje
      console.error('Error en login:', error);
      alert('Error: ' + error.message);
    } finally {
      // Reabilitar botón
      loginBtn.disabled = false;
      loginBtn.textContent = 'Login';
    }
  });

  // Permitir login con Enter
  passwordInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
      loginBtn.click();
    }
  });
});
