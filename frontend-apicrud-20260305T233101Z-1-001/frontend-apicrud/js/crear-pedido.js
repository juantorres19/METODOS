// Variables globales
let productosDisponibles = [];
let carritoProductos = [];

// Esperar a que cargue el DOM
document.addEventListener('DOMContentLoaded', () => {
    validarSesion();
    cargarClientes();
    cargarProductos();
    
    // Evento del formulario
    const formulario = document.getElementById('formulario-pedido');
    if (formulario) {
        formulario.addEventListener('submit', guardarPedido);
    }
    
    // Agregar listeners para descuento y aumento
    document.getElementById('descuento').addEventListener('change', actualizarTotal);
    document.getElementById('aumento').addEventListener('change', actualizarTotal);
});

// Cargar clientes en el select
async function cargarClientes() {
    try {
        const response = await fetchAPI('/clientes');
        console.log('Respuesta clientes:', response);
        
        if (!Array.isArray(response)) {
            console.error('Respuesta clientes no es array:', response);
            return;
        }
        
        const selectCliente = document.getElementById('id_cliente');
        
        if (!selectCliente) {
            console.error('No encontré elemento id_cliente');
            return;
        }
        
        console.log('Select encontrado, limpiando opciones...');
        
        // Limpiar opciones anteriores excepto la primera
        while (selectCliente.options.length > 1) {
            selectCliente.remove(1);
        }
        
        // Agregar clientes
        response.forEach(cliente => {
            console.log('Agregando cliente:', {
                id: cliente.id,
                id_cliente: cliente.id_cliente,
                nombre: cliente.nombre,
                email: cliente.email
            });
            
            // Usar id_cliente si existe, si no usar id
            const clienteId = cliente.id_cliente || cliente.id;
            
            if (!clienteId) {
                console.warn('Cliente sin ID:', cliente);
                return;
            }
            
            const option = document.createElement('option');
            option.value = clienteId; // Guardar el ID como value
            option.textContent = `${cliente.nombre} (${cliente.email || 'Sin email'})`;
            selectCliente.appendChild(option);
            
            console.log('Option creada:', { value: option.value, text: option.textContent });
        });
        
        console.log('Clientes cargados correctamente. Total opciones:', selectCliente.options.length);
    } catch (error) {
        console.error('Error al cargar clientes:', error);
        alert('Error al cargar clientes: ' + error.message);
    }
}

// Cargar productos disponibles
async function cargarProductos() {
    try {
        const response = await fetchAPI('/productos');
        console.log('Respuesta productos:', response);
        
        if (!Array.isArray(response)) {
            console.error('Respuesta productos no es array:', response);
            return;
        }
        
        // Guardar productos para agregar al carrito
        productosDisponibles = response;
        console.log('Productos cargados:', productosDisponibles.length);
        
        // Mostrar productos en la sección derecha
        mostrarProductosDisponibles(response);
    } catch (error) {
        console.error('Error al cargar productos:', error);
    }
}

// Mostrar productos disponibles en tarjetas
function mostrarProductosDisponibles(productos) {
    const contenedor = document.getElementById('productos-disponibles');
    
    if (!contenedor) {
        console.error('No encontré elemento productos-disponibles');
        return;
    }
    
    if (!Array.isArray(productos) || productos.length === 0) {
        contenedor.innerHTML = '<div class="text-center text-muted">No hay productos disponibles</div>';
        return;
    }
    
    let html = '';
    
    productos.forEach(producto => {
        const precioNumber = typeof producto.precio === 'string' 
            ? parseFloat(producto.precio) 
            : producto.precio;
        
        const stock = producto.stock || 0;
        const estaBajo = stock < 5;
        
        html += `
            <div class="card mb-2" style="border-left: 4px solid #007bff;">
                <div class="card-body p-3">
                    <h6 class="card-title mb-2">${producto.nombre}</h6>
                    <p class="card-text small mb-2">
                        <strong>Precio:</strong> $${isNaN(precioNumber) ? '0.00' : precioNumber.toFixed(2)}<br>
                        <strong>Stock:</strong> 
                        <span class="badge badge-${estaBajo ? 'danger' : 'success'}">
                            ${stock} disponibles
                        </span>
                    </p>
                    ${stock > 0 ? `
                        <button class="btn btn-sm btn-primary w-100" onclick="agregarProductoAlCarrito(${producto.id})">
                            <i class="fas fa-plus"></i> Agregar
                        </button>
                    ` : `
                        <button class="btn btn-sm btn-secondary w-100" disabled>
                            Agotado
                        </button>
                    `}
                </div>
            </div>
        `;
    });
    
    contenedor.innerHTML = html;
}

// Agregar producto al carrito (llamado desde modal o tabla)
function agregarProductoAlCarrito(productoId) {
    console.log('Intentando agregar producto con ID:', productoId);
    
    const producto = productosDisponibles.find(p => p.id == productoId);
    
    if (!producto) {
        alert('Producto no encontrado');
        console.error('Producto no encontrado con ID:', productoId);
        return;
    }
    
    console.log('Producto encontrado:', producto);
    
    // Convertir precio a número si es string
    const precioNumber = typeof producto.precio === 'string' 
        ? parseFloat(producto.precio) 
        : producto.precio;
    
    // Verificar si ya está en carrito
    const itemEnCarrito = carritoProductos.find(item => item.id == producto.id);
    
    if (itemEnCarrito) {
        console.log('Producto ya en carrito, incrementando cantidad');
        itemEnCarrito.cantidad += 1;
    } else {
        console.log('Agregando nuevo producto al carrito');
        carritoProductos.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: precioNumber,
            cantidad: 1,
            stock: producto.stock
        });
    }
    
    console.log('Carrito actualizado:', carritoProductos);
    actualizarTablaCarrito();
    actualizarTotal();
}

// Actualizar tabla del carrito
function actualizarTablaCarrito() {
    const tbody = document.querySelector('#tabla-carrito tbody');
    
    if (!tbody) {
        console.error('No encontré tabla-carrito');
        return;
    }
    
    tbody.innerHTML = '';
    
    if (carritoProductos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">No hay productos agregados</td></tr>';
        return;
    }
    
    carritoProductos.forEach((item, index) => {
        const subtotal = item.precio * item.cantidad;
        const fila = `
            <tr>
                <td>${item.nombre}</td>
                <td>$${isNaN(item.precio) ? '0.00' : item.precio.toFixed(2)}</td>
                <td>
                    <input type="number" min="1" max="${item.stock}" value="${item.cantidad}" 
                           onchange="cambiarCantidad(${index}, this.value)" class="form-control" style="width: 60px;">
                </td>
                <td>$${isNaN(subtotal) ? '0.00' : subtotal.toFixed(2)}</td>
                <td>
                    <button type="button" class="btn btn-sm btn-danger" onclick="eliminarDelCarrito(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
        tbody.innerHTML += fila;
    });
}

// Cambiar cantidad de un producto en el carrito
function cambiarCantidad(index, nuevaCantidad) {
    nuevaCantidad = parseInt(nuevaCantidad);
    
    if (nuevaCantidad <= 0) {
        eliminarDelCarrito(index);
        return;
    }
    
    if (nuevaCantidad > carritoProductos[index].stock) {
        alert(`Stock máximo: ${carritoProductos[index].stock}`);
        carritoProductos[index].cantidad = carritoProductos[index].stock;
    } else {
        carritoProductos[index].cantidad = nuevaCantidad;
    }
    
    actualizarTablaCarrito();
    actualizarTotal();
}

// Eliminar producto del carrito
function eliminarDelCarrito(index) {
    carritoProductos.splice(index, 1);
    actualizarTablaCarrito();
    actualizarTotal();
}

// Actualizar total
function actualizarTotal() {
    let subtotal = 0;
    
    carritoProductos.forEach(item => {
        subtotal += item.precio * item.cantidad;
    });
    
    const descuento = parseFloat(document.getElementById('descuento').value) || 0;
    const aumento = parseFloat(document.getElementById('aumento').value) || 0;
    
    const total = subtotal - descuento + aumento;
    
    const elementoTotal = document.getElementById('total-pedido');
    if (elementoTotal) {
        elementoTotal.textContent = `$${isNaN(total) ? '0.00' : total.toFixed(2)}`;
    }
    
    console.log(`Subtotal: ${subtotal}, Descuento: ${descuento}, Aumento: ${aumento}, Total: ${total}`);
}

// Guardar pedido
async function guardarPedido(event) {
    event.preventDefault();
    
    const usuarioActual = getUsuarioActual();
    
    if (!usuarioActual) {
        alert('No hay sesión activa');
        console.error('Usuario actual:', usuarioActual);
        return;
    }
    
    console.log('\n========== CREANDO PEDIDO ==========\n');
    console.log('Carrito actual:', carritoProductos);
    console.log('Cantidad de items en carrito:', carritoProductos.length);
    
    // Validar que hay cliente seleccionado
    const idClienteSelect = document.getElementById('id_cliente');
    const idClienteValue = idClienteSelect ? idClienteSelect.value : null;
    
    console.log('Select de cliente:', {
        elemento: idClienteSelect,
        valor: idClienteValue,
        textoMostrado: idClienteSelect ? idClienteSelect.selectedOptions[0].text : 'N/A'
    });
    
    if (!idClienteValue || idClienteValue === 'Seleccionar Cliente') {
        alert('❌ Por favor selecciona un cliente');
        return;
    }
    
    // Convertir a número
    const idCliente = parseInt(idClienteValue);
    console.log('ID Cliente (convertido a número):', idCliente, 'Tipo:', typeof idCliente);
    
    if (isNaN(idCliente) || idCliente <= 0) {
        alert('❌ Cliente no válido');
        console.error('ID cliente inválido:', idCliente);
        return;
    }
    
    // Validar que hay productos
    console.log('\nValidando carrito:');
    console.log('  Carrito existe:', carritoProductos !== undefined);
    console.log('  Carrito es array:', Array.isArray(carritoProductos));
    console.log('  Cantidad de items:', carritoProductos ? carritoProductos.length : 0);
    
    if (!carritoProductos || !Array.isArray(carritoProductos) || carritoProductos.length === 0) {
        alert('❌ Por favor agrega productos al pedido');
        console.error('Carrito inválido:', carritoProductos);
        return;
    }
    
    // Validar método de pago
    const metodoPagoSelect = document.getElementById('metodo_pago');
    const metodoPago = metodoPagoSelect ? metodoPagoSelect.value : null;
    
    console.log('Select de método de pago:', {
        valor: metodoPago,
        textoMostrado: metodoPagoSelect ? metodoPagoSelect.selectedOptions[0].text : 'N/A'
    });
    
    if (!metodoPago || metodoPago === 'Seleccionar Método de Pago') {
        alert('❌ Por favor selecciona un método de pago');
        console.error('Método de pago inválido:', metodoPago);
        return;
    }
    
    // Calcular total
    let subtotal = 0;
    carritoProductos.forEach((item, index) => {
        const precioNum = typeof item.precio === 'string' ? parseFloat(item.precio) : item.precio;
        const lineTotal = precioNum * item.cantidad;
        subtotal += lineTotal;
        console.log(`  Item ${index + 1}: ${item.nombre} - Precio: ${precioNum} x ${item.cantidad} = ${lineTotal}`);
    });
    
    const descuento = parseFloat(document.getElementById('descuento').value) || 0;
    const aumento = parseFloat(document.getElementById('aumento').value) || 0;
    const total = subtotal - descuento + aumento;
    
    console.log('\nCálculo de total:');
    console.log('  Subtotal:', subtotal);
    console.log('  Descuento:', descuento);
    console.log('  Aumento:', aumento);
    console.log('  Total:', total);
    
    // Preparar productos array
    const productosArray = carritoProductos.map(item => {
        const precioNum = typeof item.precio === 'string' ? parseFloat(item.precio) : item.precio;
        return {
            id_producto: parseInt(item.id), // Asegurar que es número
            cantidad: parseInt(item.cantidad), // Asegurar que es número
            precio: precioNum
        };
    });
    
    console.log('Productos a enviar (con tipos verificados):', productosArray);
    
    // Preparar datos del pedido
    const datosPedido = {
        id_cliente: idCliente,
        metodo_pago: metodoPago,
        descuento: descuento,
        aumento: aumento,
        total: total,  // Enviar total calculado
        productos: productosArray
    };
    
    console.log('\n📤 DATOS FINALES A ENVIAR:');
    console.log('  id_cliente:', datosPedido.id_cliente, '(tipo:', typeof datosPedido.id_cliente, ')');
    console.log('  metodo_pago:', datosPedido.metodo_pago, '(tipo:', typeof datosPedido.metodo_pago, ')');
    console.log('  descuento:', datosPedido.descuento);
    console.log('  aumento:', datosPedido.aumento);
    console.log('  total:', datosPedido.total, '⭐ IMPORTANTE');
    console.log('  productos (cantidad):', datosPedido.productos.length);
    console.log('Objeto JSON completo:');
    console.log(JSON.stringify(datosPedido, null, 2));
    
    try {
        console.log('\n🚀 Enviando solicitud POST a /api/pedidos...');
        const response = await fetchAPI('/pedidos', 'POST', datosPedido);
        console.log('✅ Pedido creado exitosamente:', response);
        
        alert('✅ Pedido creado correctamente');
        // Limpiar formulario
        document.getElementById('formulario-pedido').reset();
        carritoProductos = [];
        actualizarTablaCarrito();
        actualizarTotal();
        
        // Redirigir a listado de pedidos después de 2 segundos
        setTimeout(() => {
            window.location.href = 'listado-pedidos.html';
        }, 2000);
    } catch (error) {
        console.error('❌ Error al crear pedido:', error);
        console.error('Detalles:', error.message);
        alert('❌ Error al crear pedido:\n' + error.message);
    }
}
