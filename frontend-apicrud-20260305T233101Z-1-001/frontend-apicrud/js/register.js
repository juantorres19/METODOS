/**
 * SCRIPT DE REGISTRO
 * Permite crear nuevos usuarios (específicamente usuarios del sistema admin/vendedor)
 * 
 * Nota: Este registro es para crear usuarios del sistema (admin, vendedor, cajero)
 * No para crear clientes. Si necesitas registrar clientes, usa otra sección
 */

document.addEventListener('DOMContentLoaded', function () {
  // Obtener el formulario
  const formulario = document.getElementById('registerForm');

  // Si no existe el formulario, salir
  if (!formulario) {
    console.error('Formulario de registro no encontrado');
    return;
  }

  // Evento al enviar el formulario
  formulario.addEventListener('submit', async function (e) {
    e.preventDefault();

    // Obtener valores del formulario
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value.trim();
    const repeatPassword = document.getElementById('repeatPassword').value.trim();

    // Validaciones
    if (!firstName || !lastName) {
      alert('Por favor completa nombre y apellido');
      return;
    }

    if (!email) {
      alert('Por favor ingresa un correo electrónico');
      return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert('Por favor ingresa un correo válido');
      return;
    }

    if (!password || password.length < 6) {
      alert('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (password !== repeatPassword) {
      alert('Las contraseñas no coinciden');
      return;
    }

    // Crear el usuario (usuario del sistema)
    const usuario = firstName.toLowerCase() + '.' + lastName.toLowerCase();

    // Deshabilitar botón
    const submitBtn = formulario.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Registrando...';

    try {
      // Por ahora, usar el rol de vendedor por defecto para registros nuevos
      // En una aplicación real, se podría hacer mediante invitación o aprobación
      const respuesta = await fetchAPI('/usuarios', 'POST', {
        rol: 'vendedor', // Rol por defecto para nuevos usuarios
        usuario: usuario,
        contrasena: password
      });

      console.log('Registro exitoso:', respuesta);

      // Mostrar mensaje de éxito
      alert('¡Registro exitoso! Tu usuario es: ' + usuario + '\nAhora puedes iniciar sesión');

      // Limpiar formulario
      formulario.reset();

      // Redirigir a login después de 2 segundos
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 2000);

    } catch (error) {
      console.error('Error en registro:', error);
      
      // Mostrar error específico
      if (error.message.includes('usuario ya existe') || 
          error.message.includes('DUP_ENTRY') ||
          error.message.includes('ya existe')) {
        alert('Este usuario ya existe. Intenta con otro nombre');
      } else {
        alert('Error al registrarse: ' + error.message);
      }
    } finally {
      // Reabilitar botón
      submitBtn.disabled = false;
      submitBtn.textContent = 'Register Account';
    }
  });
});
