/**
 * SCRIPT PARA CREAR USUARIOS DEL SISTEMA
 * Permite crear nuevos usuarios con roles (admin, vendedor, cajero)
 * Solo los administradores ya logueados pueden crear usuarios
 * 
 * Roles disponibles:
 * - administrador: Acceso total al sistema
 * - vendedor: Puede crear/leer productos, pero NO puede eliminar
 * - cajero: Acceso limitado
 */

document.addEventListener('DOMContentLoaded', function () {
  // Validar que esté autenticado
  if (!validarSesion()) {
    return;
  }

  // Obtener el usuario actual
  const usuarioActual = getUsuarioActual();
  
  // Nota: En la versión actual, cualquier usuario logueado puede crear usuarios
  // En una app real, deberías validar que sea admin:
  // if (usuarioActual.rol !== 'administrador') {
  //   alert('No tienes permisos para crear usuarios');
  //   window.location.href = 'index.html';
  //   return;
  // }

  // Obtener elementos del formulario
  const form = document.getElementById('formulario-usuario');
  const rolSelect = document.getElementById('rol');
  const usuarioInput = document.getElementById('usuario');
  const contrasenaInput = document.getElementById('contrasena');
  const confirmarContrasenaInput = document.getElementById('confirmar_contrasena');
  const submitBtn = form.querySelector('button[type="submit"]');

  // Evento al enviar el formulario
  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    // Obtener valores
    const rol = rolSelect.value;
    const usuario = usuarioInput.value.trim();
    const contrasena = contrasenaInput.value;
    const confirmarContrasena = confirmarContrasenaInput.value;

    // Validaciones
    if (rol === 'Seleccionar Rol' || !rol) {
      alert('Por favor selecciona un rol');
      rolSelect.focus();
      return;
    }

    if (!usuario) {
      alert('Por favor ingresa un nombre de usuario');
      usuarioInput.focus();
      return;
    }

    if (usuario.length < 3) {
      alert('El usuario debe tener al menos 3 caracteres');
      usuarioInput.focus();
      return;
    }

    if (!contrasena) {
      alert('Por favor ingresa una contraseña');
      contrasenaInput.focus();
      return;
    }

    if (contrasena.length < 6) {
      alert('La contraseña debe tener al menos 6 caracteres');
      contrasenaInput.focus();
      return;
    }

    if (contrasena !== confirmarContrasena) {
      alert('Las contraseñas no coinciden');
      confirmarContrasenaInput.focus();
      return;
    }

    // Deshabilitar botón
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creando usuario...';

    try {
      // Crear objeto con los datos del usuario
      const datosUsuario = {
        rol: rol,
        usuario: usuario,
        contrasena: contrasena
      };

      console.log('Creando usuario:', datosUsuario);

      // Enviar POST a la API
      const respuesta = await fetchAPI('/usuarios', 'POST', datosUsuario);

      console.log('Usuario creado exitosamente:', respuesta);

      // Mostrar mensaje de éxito
      alert('¡Usuario creado exitosamente! ID: ' + respuesta.id);

      // Limpiar formulario
      form.reset();

      // Redirigir al listado de usuarios después de 1 segundo
      setTimeout(() => {
        window.location.href = 'listado-usuarios.html';
      }, 1000);

    } catch (error) {
      console.error('Error al crear usuario:', error);
      
      // Mostrar mensaje de error específico
      if (error.message.includes('usuario ya existe') || 
          error.message.includes('DUP_ENTRY') ||
          error.message.includes('ya existe')) {
        alert('El usuario ya existe. Por favor intenta con otro nombre');
      } else {
        alert('Error al crear usuario: ' + error.message);
      }
    } finally {
      // Reabilitar botón
      submitBtn.disabled = false;
      submitBtn.textContent = 'Crear Usuario';
    }
  });
});
