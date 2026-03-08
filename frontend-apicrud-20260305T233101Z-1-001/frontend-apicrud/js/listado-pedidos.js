// Esperar a que cargue el DOM
document.addEventListener('DOMContentLoaded', () => {
    validarSesion();
    cargarPedidos();

    // Búsqueda en tiempo real
    const searchInput = document.querySelector('input[placeholder="Buscar Pedido"]');
    if (searchInput) {
        searchInput.addEventListener('keyup', () => {
            const termino = searchInput.value;
            if (termino.length > 0) {
                buscarPedidos(termino);
            } else {
                cargarPedidos();
            }
        });
    }
});

// Cargar todos los pedidos
async function cargarPedidos() {
    try {
        const response = await fetchAPI('/pedidos');
        console.log('Respuesta pedidos:', response);
        
        if (!Array.isArray(response)) {
            console.error('Respuesta no es un array:', response);
            mostrarErrorEnTabla('Error: Respuesta inválida del servidor');
            return;
        }
        
        mostrarPedidos(response);
    } catch (error) {
        console.error('Error al cargar pedidos:', error);
        mostrarErrorEnTabla('Error al cargar pedidos: ' + error.message);
    }
}

// Buscar pedidos por cliente o número
async function buscarPedidos(termino) {
    try {
        // Filtrar en el cliente
        const response = await fetchAPI('/pedidos');
        
        if (!Array.isArray(response)) {
            mostrarErrorEnTabla('Error: Respuesta inválida del servidor');
            return;
        }
        
        const filtrados = response.filter(pedido => {
            const nombreCliente = (pedido.nombre || '') + ' ' + (pedido.apellido || '');
            return (
                nombreCliente.toLowerCase().includes(termino.toLowerCase()) ||
                (pedido.email && pedido.email.toLowerCase().includes(termino.toLowerCase())) ||
                (pedido.id && pedido.id.toString().includes(termino))
            );
        });
        
        mostrarPedidos(filtrados);
    } catch (error) {
        console.error('Error al buscar pedidos:', error);
        mostrarErrorEnTabla('Error al buscar: ' + error.message);
    }
}

// Mostrar pedidos en tabla
function mostrarPedidos(pedidos) {
    const tabla = document.getElementById('tabla-pedidos');
    
    if (!tabla) {
        console.error('No encontré elemento tabla-pedidos');
        return;
    }
    
    tabla.innerHTML = '';
    
    if (!pedidos || pedidos.length === 0) {
        tabla.innerHTML = '<tr><td colspan="7" class="text-center">No hay pedidos</td></tr>';
        return;
    }
    
    console.log('Mostrando pedidos:', pedidos);
    
    pedidos.forEach((pedido, index) => {
        // Convertir total a número si es string
        const totalNumber = typeof pedido.total === 'string' 
            ? parseFloat(pedido.total) 
            : pedido.total;
        
        // Usar `fecha` en lugar de `fecha_creacion` (es el nombre real de la columna)
        const fecha = pedido.fecha ? new Date(pedido.fecha).toLocaleDateString('es-ES') : 'N/A';
        
        // Construir nombre completo del cliente desde nombre y apellido (retornados del JOIN)
        const nombreCliente = pedido.nombre || 'N/A';
        const apellidoCliente = pedido.apellido || '';
        const clienteCompleto = apellidoCliente ? `${nombreCliente} ${apellidoCliente}` : nombreCliente;
        
        console.log('Pedido a mostrar:', {
            id: pedido.id,
            id_cliente: pedido.id_cliente,
            nombre: pedido.nombre,
            apellido: pedido.apellido,
            email: pedido.email,
            clienteCompleto: clienteCompleto
        });
        
        const fila = `
            <tr>
                <td>${pedido.id || 'N/A'}</td>
                <td><strong>${clienteCompleto}</strong></td>
                <td>${pedido.email || 'N/A'}</td>
                <td>${fecha}</td>
                <td>$${isNaN(totalNumber) ? '0.00' : totalNumber.toFixed(2)}</td>
                <td>
                    <span class="badge badge-${pedido.estado === 'completado' ? 'success' : 'warning'}">
                        ${pedido.estado || 'pendiente'}
                    </span>
                </td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="verDetalles(${pedido.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="eliminarPedido(${pedido.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
        tabla.innerHTML += fila;
    });
}

// Ver detalles del pedido
async function verDetalles(idPedido) {
    try {
        const response = await fetchAPI(`/pedidos/${idPedido}`);
        console.log('Detalles pedido:', response);
        
        // Guardar en sessionStorage para mostrar en modal o página de detalles
        sessionStorage.setItem('pedidoEnVista', JSON.stringify(response));
        window.location.href = 'detalles-pedido.html';
    } catch (error) {
        console.error('Error al obtener detalles:', error);
        alert('Error al obtener detalles del pedido: ' + error.message);
    }
}

// Eliminar pedido
async function eliminarPedido(id) {
    const usuarioActual = getUsuarioActual();
    
    if (!usuarioActual) {
        alert('No hay sesión activa');
        return;
    }
    
    if (!confirm('¿Estás seguro de que quieres eliminar este pedido?')) {
        return;
    }
    
    try {
        const response = await fetchAPI(`/pedidos/${id}`, 'DELETE');
        console.log('Pedido eliminado:', response);
        alert('Pedido eliminado correctamente');
        cargarPedidos();
    } catch (error) {
        console.error('Error al eliminar pedido:', error);
        alert('Error al eliminar pedido: ' + error.message);
    }
}

// Mostrar error en tabla
function mostrarErrorEnTabla(mensaje) {
    const tabla = document.getElementById('tabla-pedidos');
    if (tabla) {
        tabla.innerHTML = `<tr><td colspan="7" class="text-danger text-center"><strong>${mensaje}</strong></td></tr>`;
    }
}
