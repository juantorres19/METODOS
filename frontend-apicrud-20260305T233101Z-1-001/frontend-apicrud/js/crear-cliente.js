// Esperar a que cargue el DOM
document.addEventListener('DOMContentLoaded', () => {
    validarSesion();
    
    const formulario = document.getElementById('formulario-cliente');
    if (formulario) {
        formulario.addEventListener('submit', crearCliente);
    }
});

// Crear nuevo cliente
async function crearCliente(event) {
    event.preventDefault();
    
    const usuarioActual = getUsuarioActual();
    
    if (!usuarioActual) {
        alert('No hay sesión activa');
        return;
    }
    
    // Obtener datos del formulario
    const nombre = document.getElementById('nombre-cli').value.trim();
    const apellido = document.getElementById('apellido-cli').value.trim();
    const email = document.getElementById('email-cli').value.trim();
    const celular = document.getElementById('celular-cli').value.trim();
    const direccion = document.getElementById('direccion-cli').value.trim();
    const direccion2 = document.getElementById('direccion2-cli').value.trim();
    const descripcion = document.getElementById('descripcion-cli').value.trim();
    
    // Validaciones básicas
    if (!nombre || !apellido || !email) {
        alert('Por favor completa los campos obligatorios (Nombre, Apellido, Email)');
        return;
    }
    
    // Validar email
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regexEmail.test(email)) {
        alert('Por favor ingresa un email válido');
        return;
    }
    
    // Validar celular (solo números)
    if (!/^[0-9\s\-\+]+$/.test(celular)) {
        alert('El celular debe contener solo números');
        return;
    }
    
    // Preparar datos
    const datosCliente = {
        nombre: `${nombre} ${apellido}`,
        email: email,
        telefono: celular,
        direccion: direccion,
        direccion2: direccion2 || null,
        notas: descripcion || null
    };
    
    console.log('Enviando cliente:', datosCliente);
    
    try {
        const response = await fetchAPI('/clientes', 'POST', datosCliente);
        console.log('Cliente creado:', response);
        
        alert('Cliente creado correctamente');
        
        // Limpiar formulario
        document.getElementById('formulario-cliente').reset();
        
        // Redirigir a listado de clientes después de 2 segundos
        setTimeout(() => {
            window.location.href = 'listado-clientes.html';
        }, 2000);
    } catch (error) {
        console.error('Error al crear cliente:', error);
        
        // Mostrar error específico
        if (error.message.includes('email ya existe') || 
            error.message.includes('DUP_ENTRY') ||
            error.message.includes('ya existe')) {
            alert('Este email ya está registrado. Intenta con otro');
        } else {
            alert('Error al crear cliente: ' + error.message);
        }
    }
}
