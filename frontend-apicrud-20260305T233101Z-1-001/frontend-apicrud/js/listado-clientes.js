// Esperar a que cargue el DOM
document.addEventListener('DOMContentLoaded', () => {
    validarSesion();
    cargarClientes();

    // Búsqueda en tiempo real
    const searchInput = document.querySelector('input[placeholder="Buscar Cliente"]');
    if (searchInput) {
        searchInput.addEventListener('keyup', () => {
            const termino = searchInput.value;
            if (termino.length > 0) {
                buscarClientes(termino);
            } else {
                cargarClientes();
            }
        });
    }
});

// Cargar todos los clientes
async function cargarClientes() {
    try {
        const response = await fetchAPI('/clientes');
        console.log('Respuesta clientes:', response);
        
        if (!Array.isArray(response)) {
            console.error('Respuesta no es un array:', response);
            mostrarErrorEnTabla('Error: Respuesta inválida del servidor');
            return;
        }
        
        mostrarClientes(response);
    } catch (error) {
        console.error('Error al cargar clientes:', error);
        mostrarErrorEnTabla('Error al cargar clientes: ' + error.message);
    }
}

// Buscar clientes por nombre
async function buscarClientes(termino) {
    try {
        // Filtrar en el cliente
        const response = await fetchAPI('/clientes');
        
        if (!Array.isArray(response)) {
            mostrarErrorEnTabla('Error: Respuesta inválida del servidor');
            return;
        }
        
        const filtrados = response.filter(cliente => 
            cliente.nombre.toLowerCase().includes(termino.toLowerCase()) ||
            (cliente.email && cliente.email.toLowerCase().includes(termino.toLowerCase())) ||
            (cliente.telefono && cliente.telefono.includes(termino))
        );
        
        mostrarClientes(filtrados);
    } catch (error) {
        console.error('Error al buscar clientes:', error);
        mostrarErrorEnTabla('Error al buscar: ' + error.message);
    }
}

// Mostrar clientes en tabla
function mostrarClientes(clientes) {
    const tabla = document.getElementById('tabla-clientes');
    
    if (!tabla) {
        console.error('No encontré elemento tabla-clientes');
        return;
    }
    
    tabla.innerHTML = '';
    
    if (!clientes || clientes.length === 0) {
        tabla.innerHTML = '<tr><td colspan="6" class="text-center">No hay clientes</td></tr>';
        return;
    }
    
    clientes.forEach((cliente, index) => {
        const fecha = cliente.fecha_creacion ? new Date(cliente.fecha_creacion).toLocaleDateString('es-ES') : 'N/A';
        
        const fila = `
            <tr>
                <td>${index + 1}</td>
                <td><strong>${cliente.nombre || 'N/A'}</strong></td>
                <td>${cliente.email || 'N/A'}</td>
                <td>${cliente.telefono || 'N/A'}</td>
                <td>${fecha}</td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editarCliente(${cliente.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="eliminarCliente(${cliente.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
        tabla.innerHTML += fila;
    });
}

// Editar cliente
function editarCliente(id) {
    const usuarioActual = getUsuarioActual();
    
    if (!usuarioActual) {
        alert('No hay sesión activa');
        return;
    }
    
    // Guardar en sessionStorage para editar-cliente.html
    sessionStorage.setItem('clienteEnEdicion', id);
    window.location.href = 'editar-cliente.html';
}

// Eliminar cliente
async function eliminarCliente(id) {
    const usuarioActual = getUsuarioActual();
    
    if (!usuarioActual) {
        alert('No hay sesión activa');
        return;
    }
    
    if (!confirm('¿Estás seguro de que quieres eliminar este cliente?')) {
        return;
    }
    
    try {
        const response = await fetchAPI(`/clientes/${id}`, 'DELETE');
        console.log('Cliente eliminado:', response);
        alert('Cliente eliminado correctamente');
        cargarClientes();
    } catch (error) {
        console.error('Error al eliminar cliente:', error);
        alert('Error al eliminar cliente: ' + error.message);
    }
}

// Mostrar error en tabla
function mostrarErrorEnTabla(mensaje) {
    const tabla = document.getElementById('tabla-clientes');
    if (tabla) {
        tabla.innerHTML = `<tr><td colspan="6" class="text-danger text-center"><strong>${mensaje}</strong></td></tr>`;
    }
}
