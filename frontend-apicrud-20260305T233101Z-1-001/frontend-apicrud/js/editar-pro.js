/**
 * SCRIPT PARA EDITAR PRODUCTOS
 * Lee el producto del sessionStorage (guardado desde listado-pro.js)
 * Muestra los datos para editar y envía PUT a la API
 */

document.addEventListener('DOMContentLoaded', function () {
  // Validar que esté autenticado
  if (!validarSesion()) {
    return;
  }

  // Obtener elementos del formulario
  const form = document.getElementById('formEditarProducto');
  const nombreInput = document.getElementById('nombreProducto');
  const precioInput = document.getElementById('precioProducto');
  const stockInput = document.getElementById('stockProducto');
  const descripcionInput = document.getElementById('descripcionProducto');
  const imagenInput = document.getElementById('imagenProducto');
  const imagenPreview = document.getElementById('imagenProductoPreview');
  const submitBtn = document.getElementById('actualizarProductoBtn');

  // Obtener el producto del sessionStorage
  const productoJSON = sessionStorage.getItem('productoEditar');

  if (!productoJSON) {
    alert('No hay producto para editar');
    window.location.href = 'listado-pro.html';
    return;
  }

  // Parsear el producto
  const producto = JSON.parse(productoJSON);

  // Llenar el formulario con la información del producto
  nombreInput.value = producto.nombre || '';
  precioInput.value = producto.precio || '';
  stockInput.value = producto.stock || '';
  descripcionInput.value = producto.descripcion || '';
  imagenInput.value = producto.imagen || '';

  // Mostrar imagen en preview
  if (producto.imagen) {
    imagenPreview.src = producto.imagen;
  }

  // Evento para actualizar preview de imagen
  imagenInput.addEventListener('input', function () {
    if (this.value.trim()) {
      imagenPreview.src = this.value;
      imagenPreview.onerror = function () {
        imagenPreview.src = 'https://m.media-amazon.com/images/I/61XV8PihCwL._SY250_.jpg';
      };
    }
  });

  // Evento al enviar el formulario
  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    // Obtener valores del formulario
    const nombre = nombreInput.value.trim();
    const precio = parseFloat(precioInput.value);
    const stock = parseInt(stockInput.value);
    const descripcion = descripcionInput.value.trim();
    const imagen = imagenInput.value.trim();

    // Validaciones
    if (!nombre) {
      alert('Por favor ingresa el nombre del producto');
      nombreInput.focus();
      return;
    }

    if (isNaN(precio) || precio <= 0) {
      alert('Por favor ingresa un precio válido (mayor que 0)');
      precioInput.focus();
      return;
    }

    if (isNaN(stock) || stock < 0) {
      alert('Por favor ingresa un stock válido (número entero)');
      stockInput.focus();
      return;
    }

    // Deshabilitar botón
    submitBtn.disabled = true;
    submitBtn.textContent = 'Actualizando...';

    try {
      // Crear objeto con los datos actualizados
      const datosProducto = {
        nombre: nombre,
        precio: precio, // Ya es number por parseFloat
        stock: stock,   // Ya es number por parseInt
        descripcion: descripcion || '',
        imagen: imagen || ''
      };

      console.log('Actualizando producto:', producto.id, 'con datos:', datosProducto);

      // Enviar PUT a la API
      const respuesta = await fetchAPI(`/productos/${producto.id}`, 'PUT', datosProducto);

      console.log('Producto actualizado:', respuesta);

      // Mostrar mensaje de éxito
      alert('¡Producto actualizado exitosamente!');

      // Limpiar sessionStorage
      sessionStorage.removeItem('productoEditar');

      // Redirigir al listado
      setTimeout(() => {
        window.location.href = 'listado-pro.html';
      }, 1000);

    } catch (error) {
      console.error('Error al actualizar producto:', error);
      alert('Error al actualizar producto: ' + error.message);
    } finally {
      // Reabilitar botón
      submitBtn.disabled = false;
      submitBtn.textContent = 'Actualizar Producto';
    }
  });
});
