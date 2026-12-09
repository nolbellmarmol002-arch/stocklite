// Key used to store the products in localStorage
const CLAVE_PRODUCTOS = "stocklite_productos";

// Id of the product being edited (null means we are creating a new one)
let idEditando = null;

function obtenerProductos() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_PRODUCTOS)) || [];
  } catch (error) {
    return [];
  }
}

function guardarProductos(lista) {
  localStorage.setItem(CLAVE_PRODUCTOS, JSON.stringify(lista));
}

// Small helper to build a button
function crearBoton(texto, clase, alHacerClic) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.textContent = texto;
  boton.className = clase;
  boton.addEventListener("click", alHacerClic);
  return boton;
}

// HU-02: draw the list of products (or the empty message)
function mostrarProductos() {
  const productos = obtenerProductos();
  const cuerpo = document.getElementById("cuerpoProductos");
  const mensajeVacio = document.getElementById("mensajeVacio");
  const tabla = document.getElementById("tablaProductos");

  cuerpo.innerHTML = "";
  mensajeVacio.style.display = productos.length === 0 ? "block" : "none";
  tabla.style.display = productos.length === 0 ? "none" : "table";

  productos.forEach(function (producto) {
    const fila = document.createElement("tr");

    [producto.nombre, producto.categoria, producto.precio, producto.cantidad].forEach(function (valor) {
      const celda = document.createElement("td");
      celda.textContent = valor;
      fila.appendChild(celda);
    });

    // HU-03 and HU-04: action buttons
    const celdaAcciones = document.createElement("td");
    celdaAcciones.appendChild(crearBoton("Editar", "btnEditar", function () {
      editarProducto(producto.id);
    }));
    celdaAcciones.appendChild(crearBoton("Eliminar", "btnEliminar", function () {
      eliminarProducto(producto.id);
    }));
    fila.appendChild(celdaAcciones);

    cuerpo.appendChild(fila);
  });
}

// HU-03: load a product into the form to edit it
function editarProducto(id) {
  const producto = obtenerProductos().find(function (p) { return p.id === id; });
  if (!producto) return;

  document.getElementById("txtNombre").value = producto.nombre;
  document.getElementById("txtCategoria").value = producto.categoria;
  document.getElementById("txtPrecio").value = producto.precio;
  document.getElementById("txtCantidad").value = producto.cantidad;

  idEditando = id;
  document.getElementById("btnGuardar").textContent = "Actualizar";
  document.getElementById("btnCancelar").style.display = "inline";
}

// Leave edit mode and clean the form
function cancelarEdicion() {
  idEditando = null;
  document.getElementById("formProducto").reset();
  document.getElementById("btnGuardar").textContent = "Guardar";
  document.getElementById("btnCancelar").style.display = "none";
}

// HU-04: delete a product after asking for confirmation
function eliminarProducto(id) {
  if (!confirm("¿Seguro que deseas eliminar este producto?")) return;

  const productos = obtenerProductos().filter(function (p) { return p.id !== id; });
  guardarProductos(productos);

  if (idEditando === id) cancelarEdicion();
  mostrarProductos();
}

// HU-01 and HU-03: create a new product or update the one being edited
document.getElementById("formProducto").addEventListener("submit", function (evento) {
  evento.preventDefault();

  const datos = {
    nombre: document.getElementById("txtNombre").value.trim(),
    categoria: document.getElementById("txtCategoria").value.trim(),
    precio: parseFloat(document.getElementById("txtPrecio").value),
    cantidad: parseInt(document.getElementById("txtCantidad").value, 10)
  };

  const productos = obtenerProductos();

  if (idEditando !== null) {
    // Update the existing product
    const indice = productos.findIndex(function (p) { return p.id === idEditando; });
    if (indice !== -1) {
      productos[indice] = Object.assign({ id: idEditando }, datos);
    }
  } else {
    // Create a new product
    productos.push(Object.assign({ id: Date.now() }, datos));
  }

  guardarProductos(productos);
  cancelarEdicion();
  mostrarProductos();
});

document.getElementById("btnCancelar").addEventListener("click", cancelarEdicion);

// Show the saved products when the page loads
mostrarProductos();