// Esperar a que cargue el DOM
document.addEventListener('DOMContentLoaded', () => {
    validarSesion();
    cargarUsuarios();

    // Búsqueda en tiempo real
    const searchInput = document.querySelector('input[placeholder="Buscar Usuario"]');
    if (searchInput) {
        searchInput.addEventListener('keyup', () => {
            const termino = searchInput.value;
            if (termino.length > 0) {
                buscarUsuarios(termino);
            } else {
                cargarUsuarios();
            }
        });
    }
});

// Cargar todos los usuarios
async function cargarUsuarios() {
    try {
        const response = await fetchAPI('/usuarios');
        console.log('Respuesta usuarios:', response);
        
        if (!Array.isArray(response)) {
            console.error('Respuesta no es un array:', response);
            mostrarErrorEnTabla('Error: Respuesta inválida del servidor');
            return;
        }
        
        mostrarUsuarios(response);
    } catch (error) {
        console.error('Error al cargar usuarios:', error);
        mostrarErrorEnTabla('Error al cargar usuarios: ' + error.message);
    }
}

// Buscar usuarios por nombre o usuario
async function buscarUsuarios(termino) {
    try {
        // Filtrar en el cliente ya que la API no tiene endpoint de búsqueda específico
        const response = await fetchAPI('/usuarios');
        
        if (!Array.isArray(response)) {
            mostrarErrorEnTabla('Error: Respuesta inválida del servidor');
            return;
        }
        
        const filtrados = response.filter(usuario => 
            usuario.usuario.toLowerCase().includes(termino.toLowerCase()) ||
            (usuario.email && usuario.email.toLowerCase().includes(termino.toLowerCase()))
        );
        
        mostrarUsuarios(filtrados);
    } catch (error) {
        console.error('Error al buscar usuarios:', error);
        mostrarErrorEnTabla('Error al buscar: ' + error.message);
    }
}

// Mostrar usuarios en tabla
function mostrarUsuarios(usuarios) {
    const tabla = document.getElementById('tabla-usuarios');
    
    if (!tabla) {
        console.error('No encontré elemento tabla-usuarios');
        return;
    }
    
    tabla.innerHTML = '';
    
    if (!usuarios || usuarios.length === 0) {
        tabla.innerHTML = '<tr><td colspan="5" class="text-center">No hay usuarios</td></tr>';
        return;
    }
    
    usuarios.forEach((usuario, index) => {
        const fecha = usuario.fecha_creacion ? new Date(usuario.fecha_creacion).toLocaleDateString('es-ES') : 'N/A';
        
        const fila = `
            <tr>
                <td>${index + 1}</td>
                <td><strong>${usuario.usuario || 'N/A'}</strong></td>
                <td>
                    <span class="badge badge-${usuario.rol === 'administrador' ? 'danger' : 'info'}">
                        ${usuario.rol || 'N/A'}
                    </span>
                </td>
                <td>${fecha}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="eliminarUsuario(${usuario.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
        tabla.innerHTML += fila;
    });
}

// Eliminar usuario
async function eliminarUsuario(id) {
    const usuarioActual = getUsuarioActual();
    
    if (!usuarioActual) {
        alert('No hay sesión activa');
        return;
    }
    
    // Solo administradores pueden eliminar
    if (usuarioActual.rol !== 'administrador') {
        alert('No tienes permiso para eliminar usuarios');
        return;
    }
    
    if (!confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
        return;
    }
    
    try {
        const response = await fetchAPI(`/usuarios/${id}`, 'DELETE');
        console.log('Usuario eliminado:', response);
        alert('Usuario eliminado correctamente');
        cargarUsuarios();
    } catch (error) {
        console.error('Error al eliminar usuario:', error);
        alert('Error al eliminar usuario: ' + error.message);
    }
}

// Mostrar error en tabla
function mostrarErrorEnTabla(mensaje) {
    const tabla = document.getElementById('tabla-usuarios');
    if (tabla) {
        tabla.innerHTML = `<tr><td colspan="5" class="text-danger text-center"><strong>${mensaje}</strong></td></tr>`;
    }
}
