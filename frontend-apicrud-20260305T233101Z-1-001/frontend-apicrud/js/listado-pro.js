/**
 * SCRIPT DE LISTADO Y CRUD DE PRODUCTOS
 * Permite:
 * - Cargar y mostrar todos los productos en una tabla
 * - Buscar productos por nombre
 * - Editar productos
 * - Eliminar productos (solo administradores)
 * 
 * Nota: Vendedores NO pueden eliminar productos
 */

let productosActuales = []; // Array para almacenar productos cargados
let productoEditando = null; // Para almacenar el producto siendo editado

document.addEventListener('DOMContentLoaded', function () {
  // Validar que esté autenticado
  if (!validarSesion()) {
    return;
  }

  // Obtener el usuario actual
  const usuarioActual = getUsuarioActual();
  console.log('Usuario actual:', usuarioActual);

  // Cargar todos los productos al abrir la página
  cargarProductos();

  // Configurar el buscador
  const searchInput = document.querySelector('input[type="search"]');
  if (searchInput) {
    // Buscar mientras se escribe
    searchInput.addEventListener('keyup', function (e) {
      const termino = this.value.trim();
      if (termino.length >= 3) {
        buscarProductos(termino);
      } else if (termino.length === 0) {
        cargarProductos(); // Si está vacío, mostrar todos
      }
    });
  }

  // Hacer funciones globales para que el HTML pueda llamarlas
  window.editarProducto = editarProducto;
  window.eliminarProducto = eliminarProducto;
});

/**
 * Cargar todos los productos desde la API
 */
async function cargarProductos() {
  try {
    console.log('Cargando productos...');

    // Mostrar mensaje de carga
    const tablaBody = document.querySelector('tbody');
    if (tablaBody) {
      tablaBody.innerHTML = '<tr><td colspan="7" class="text-center">Cargando productos...</td></tr>';
    }

    // Obtener productos de la API
    const productos = await fetchAPI('/productos');

    // Validar que sea un array
    if (!Array.isArray(productos)) {
      console.error('La API no retornó un array de productos:', productos);
      throw new Error('Respuesta inválida del servidor');
    }

    // Almacenar en variable global
    productosActuales = productos;

    console.log('Productos cargados:', productos);

    // Mostrar los productos en la tabla
    mostrarProductos(productos);

  } catch (error) {
    console.error('Error al cargar productos:', error);
    
    const tablaBody = document.querySelector('tbody');
    if (tablaBody) {
      tablaBody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center text-danger">
            Error al cargar productos: ${error.message}
          </td>
        </tr>
      `;
    }
    
    alert('Error al cargar productos: ' + error.message);
  }
}

/**
 * Buscar productos por nombre
 */
async function buscarProductos(termino) {
  try {
    console.log('Buscando:', termino);

    // Mostrar mensaje de búsqueda
    const tablaBody = document.querySelector('tbody');
    if (tablaBody) {
      tablaBody.innerHTML = '<tr><td colspan="7" class="text-center">Buscando...</td></tr>';
    }

    // Buscar en la API
    const resultados = await fetchAPI(`/productos/buscar?nombre=${encodeURIComponent(termino)}`);

    console.log('Resultados de búsqueda:', resultados);

    // Validar que sea array
    if (!Array.isArray(resultados)) {
      throw new Error('Respuesta inválida del servidor');
    }

    // Mostrar resultados
    mostrarProductos(resultados);

  } catch (error) {
    console.error('Error en búsqueda:', error);
    
    // Si no encuentra resultados, mostrar mensaje
    const tablaBody = document.querySelector('tbody');
    if (tablaBody) {
      tablaBody.innerHTML = '<tr><td colspan="7" class="text-center text-warning">No se encontraron productos</td></tr>';
    }
  }
}

/**
 * Mostrar productos en la tabla HTML
 */
function mostrarProductos(productos) {
  const tablaBody = document.querySelector('tbody');
  
  if (!tablaBody) {
    console.error('Tabla no encontrada');
    return;
  }

  // Limpiar tabla
  tablaBody.innerHTML = '';

  // Si no hay productos, mostrar mensaje
  if (productos.length === 0) {
    tablaBody.innerHTML = '<tr><td colspan="7" class="text-center">No hay productos</td></tr>';
    return;
  }

  // Obtener el usuario actual para validar rol
  const usuarioActual = getUsuarioActual();

  // Crear fila para cada producto
  productos.forEach(producto => {
    const fila = document.createElement('tr');

    // Convertir precio a número si viene como string
    const precioNumber = typeof producto.precio === 'string' 
      ? parseFloat(producto.precio) 
      : producto.precio;

    // Botón de eliminar solo para administradores
    let botones = `
      <button class="btn btn-sm btn-info" onclick="editarProducto(${producto.id})">
        <i class="fas fa-edit"></i> Editar
      </button>
    `;

    // Solo mostrar botón eliminar si es administrador
    if (usuarioActual && usuarioActual.rol === 'administrador') {
      botones += ` 
        <button class="btn btn-sm btn-danger" onclick="eliminarProducto(${producto.id})">
          <i class="fas fa-trash"></i> Eliminar
        </button>
      `;
    }

    fila.innerHTML = `
      <td>${producto.id}</td>
      <td>${producto.nombre}</td>
      <td>${producto.descripcion || '-'}</td>
      <td>$${isNaN(precioNumber) ? '0.00' : precioNumber.toFixed(2)}</td>
      <td>${producto.stock}</td>
      <td>
        <img src="${producto.imagen || 'https://via.placeholder.com/50'}" 
             alt="${producto.nombre}" 
             style="max-width: 50px; max-height: 50px; object-fit: cover;">
      </td>
      <td>${botones}</td>
    `;

    tablaBody.appendChild(fila);
  });
}

/**
 * Editar un producto (abre modal o redirige)
 */
function editarProducto(id) {
  console.log('Editando producto:', id);

  // Buscar el producto en el array
  const producto = productosActuales.find(p => p.id === id);

  if (!producto) {
    alert('Producto no encontrado');
    return;
  }

  // Guardar en sessionStorage para que otra página lo lea
  sessionStorage.setItem('productoEditar', JSON.stringify(producto));

  // Redirigir a página de edición
  window.location.href = 'editar-pro.html';
}

/**
 * Eliminar un producto (solo administradores)
 */
async function eliminarProducto(id) {
  // Obtener usuario actual
  const usuarioActual = getUsuarioActual();

  // Validar que sea administrador
  if (!usuarioActual || usuarioActual.rol !== 'administrador') {
    alert('No tienes permisos para eliminar productos');
    return;
  }

  // Pedir confirmación
  if (!confirm('¿Estás seguro de que deseas eliminar este producto?')) {
    return;
  }

  try {
    console.log('Eliminando producto:', id);

    // Enviar DELETE a la API
    const respuesta = await fetchAPI(`/productos/${id}`, 'DELETE');

    console.log('Producto eliminado:', respuesta);

    // Mostrar mensaje de éxito
    alert('Producto eliminado exitosamente');

    // Recargar la tabla
    cargarProductos();

  } catch (error) {
    console.error('Error al eliminar producto:', error);
    alert('Error al eliminar producto: ' + error.message);
  }
}

/**
 * Función para exportar en caso de que se necesite desde otra parte
 */
window.cargarProductos = cargarProductos;
window.buscarProductos = buscarProductos;
