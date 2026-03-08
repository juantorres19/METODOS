/**
 * SCRIPT PARA CREAR PRODUCTOS
 * Permite crear nuevos productos en el inventario
 * 
 * Validaciones:
 * - Nombre del producto (requerido)
 * - Precio (requerido, número positivo)
 * - Stock (requerido, número entero positivo)
 * - Descripción (opcional)
 * - Imagen URL (opcional)
 */

document.addEventListener('DOMContentLoaded', function () {
  // Validar que la sesión esté activa (usuario debe estar logueado)
  if (!validarSesion()) {
    return;
  }

  // Obtener elementos del formulario
  const form = document.getElementById('formCrearProducto');
  const nombreInput = document.getElementById('nombreProducto');
  const precioInput = document.getElementById('precioProducto');
  const stockInput = document.getElementById('stockProducto');
  const descripcionInput = document.getElementById('descripcionProducto');
  const imagenInput = document.getElementById('imagenProducto');
  const imagenPreview = document.getElementById('imagenProductoPreview');
  const submitBtn = document.getElementById('crearProductoBtn');

  // Evento para actualizar la vista previa de la imagen cuando se ingresa la URL
  imagenInput.addEventListener('input', function () {
    if (this.value.trim()) {
      imagenPreview.src = this.value;
      // Manejo de error si la imagen no carga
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

    // Deshabilitar botón mientras se procesa
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creando producto...';

    try {
      // Crear objeto con los datos del producto
      const datosProducto = {
        nombre: nombre,
        precio: precio, // Ya es number por parseFloat
        stock: stock,   // Ya es number por parseInt
        descripcion: descripcion || '', // Si está vacía, mandar string vacío
        imagen: imagen || '' // Si está vacía, mandar string vacío
      };

      console.log('Enviando datos:', datosProducto);

      // Enviar POST a la API
      const respuesta = await fetchAPI('/productos', 'POST', datosProducto);

      console.log('Producto creado exitosamente:', respuesta);

      // Mostrar mensaje de éxito
      alert('¡Producto creado exitosamente!');

      // Limpiar formulario
      form.reset();

      // Restablecer imagen de preview
      imagenPreview.src = 'https://m.media-amazon.com/images/I/61XV8PihCwL._SY250_.jpg';

      // Redirigir al listado de productos después de 1 segundo
      setTimeout(() => {
        window.location.href = 'listado-pro.html';
      }, 1000);

    } catch (error) {
      console.error('Error al crear producto:', error);
      alert('Error al crear producto: ' + error.message);
    } finally {
      // Reabilitar botón
      submitBtn.disabled = false;
      submitBtn.textContent = 'Crear Producto';
    }
  });
});
