// Keys used to store the data in localStorage
const CLAVE_PRODUCTOS = "stocklite_productos";
const CLAVE_MOVIMIENTOS = "stocklite_movimientos";

// HU-10: a product with this quantity or less is considered low stock
const UMBRAL_STOCK_BAJO = 5;

// Id of the product being edited (null means we are creating a new one)
let idEditando = null;

// ---------- Storage helpers ----------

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

function obtenerMovimientos() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_MOVIMIENTOS)) || [];
  } catch (error) {
    return [];
  }
}

function guardarMovimientos(lista) {
  localStorage.setItem(CLAVE_MOVIMIENTOS, JSON.stringify(lista));
}

// ---------- UI helpers ----------

// Small helper to build a button
function crearBoton(texto, clase, alHacerClic) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.textContent = texto;
  boton.className = clase;
  boton.addEventListener("click", alHacerClic);
  return boton;
}

// Show a message under the movement form (error in red, success in green)
function mostrarMensaje(texto, esError) {
  const mensaje = document.getElementById("mensajeMovimiento");
  mensaje.textContent = texto;
  mensaje.className = esError ? "mensaje-error" : "mensaje-ok";
}

// HU-11: show a message under the product form (error in red, success in green)
function mostrarMensajeProducto(texto, esError) {
  const mensaje = document.getElementById("mensajeProducto");
  mensaje.textContent = texto;
  mensaje.className = esError ? "mensaje-error" : "mensaje-ok";
}

// HU-11: return an error text, or "" if the product data is valid
function validarProducto(datos) {
  if (datos.nombre === "") return "El nombre es obligatorio.";
  if (datos.categoria === "") return "La categoría es obligatoria.";
  if (isNaN(datos.precio) || datos.precio < 0) return "El precio debe ser un número igual o mayor que cero.";
  if (isNaN(datos.cantidad) || datos.cantidad < 0) return "La cantidad debe ser un número entero igual o mayor que cero.";

  // No duplicated names (ignoring upper/lower case and the product being edited)
  const duplicado = obtenerProductos().some(function (p) {
    return p.nombre.toLowerCase() === datos.nombre.toLowerCase() && p.id !== idEditando;
  });
  if (duplicado) return "Ya existe un producto con ese nombre.";

  return "";
}

// Fill the product selector used by the movement form
function llenarSelectProductos() {
  const select = document.getElementById("selProducto");
  const seleccionado = select.value; // keep the current choice if possible
  select.innerHTML = "";

  obtenerProductos().forEach(function (producto) {
    const opcion = document.createElement("option");
    opcion.value = producto.id;
    opcion.textContent = producto.nombre;
    select.appendChild(opcion);
  });

  if (seleccionado) select.value = seleccionado;
}

// ---------- Search and filters (HU-09) ----------

// Fill the category filter with the categories that exist
function llenarFiltroCategorias() {
  const select = document.getElementById("selFiltroCategoria");
  const seleccionada = select.value; // keep the current choice if possible
  select.innerHTML = "";

  const opcionTodas = document.createElement("option");
  opcionTodas.value = "";
  opcionTodas.textContent = "Todas";
  select.appendChild(opcionTodas);

  const categorias = [];
  obtenerProductos().forEach(function (producto) {
    if (categorias.indexOf(producto.categoria) === -1) categorias.push(producto.categoria);
  });
  categorias.sort();

  categorias.forEach(function (categoria) {
    const opcion = document.createElement("option");
    opcion.value = categoria;
    opcion.textContent = categoria;
    select.appendChild(opcion);
  });

  select.value = categorias.indexOf(seleccionada) !== -1 ? seleccionada : "";
}

// Products that match the search text and the selected category
function obtenerProductosFiltrados() {
  const texto = document.getElementById("txtBuscar").value.trim().toLowerCase();
  const categoria = document.getElementById("selFiltroCategoria").value;

  return obtenerProductos().filter(function (producto) {
    const coincideNombre = producto.nombre.toLowerCase().indexOf(texto) !== -1;
    const coincideCategoria = categoria === "" || producto.categoria === categoria;
    return coincideNombre && coincideCategoria;
  });
}

// ---------- Products (HU-01 to HU-04, HU-09, HU-10, HU-11) ----------

// HU-02, HU-09 and HU-10: draw the list of products
function mostrarProductos() {
  llenarFiltroCategorias();

  const total = obtenerProductos().length;
  const productos = obtenerProductosFiltrados();
  const cuerpo = document.getElementById("cuerpoProductos");
  const mensajeVacio = document.getElementById("mensajeVacio");
  const tabla = document.getElementById("tablaProductos");

  cuerpo.innerHTML = "";
  mensajeVacio.textContent = total === 0
    ? "No hay productos registrados."
    : "Ningún producto coincide con la búsqueda.";
  mensajeVacio.style.display = productos.length === 0 ? "block" : "none";
  tabla.style.display = productos.length === 0 ? "none" : "table";

  productos.forEach(function (producto) {
    const fila = document.createElement("tr");
    const valores = [producto.nombre, producto.categoria, producto.precio, producto.cantidad];

    valores.forEach(function (valor, indice) {
      const celda = document.createElement("td");
      celda.textContent = valor;

      // HU-10: low stock warning next to the quantity
      if (indice === 3 && producto.cantidad <= UMBRAL_STOCK_BAJO) {
        const etiqueta = document.createElement("span");
        etiqueta.className = "etiqueta-stock-bajo";
        etiqueta.textContent = "Stock bajo";
        celda.appendChild(etiqueta);
      }
      fila.appendChild(celda);
    });

    if (producto.cantidad <= UMBRAL_STOCK_BAJO) fila.className = "stock-bajo";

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

  // Keep the movement selector in sync with the product list
  llenarSelectProductos();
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

// HU-01, HU-03 and HU-11: validate, then create or update a product
document.getElementById("formProducto").addEventListener("submit", function (evento) {
  evento.preventDefault();

  const datos = {
    nombre: document.getElementById("txtNombre").value.trim(),
    categoria: document.getElementById("txtCategoria").value.trim(),
    precio: parseFloat(document.getElementById("txtPrecio").value),
    cantidad: parseInt(document.getElementById("txtCantidad").value, 10)
  };

  // HU-11: stop here if the data is not valid
  const error = validarProducto(datos);
  if (error !== "") {
    mostrarMensajeProducto(error, true);
    return;
  }

  const productos = obtenerProductos();

  if (idEditando !== null) {
    const indice = productos.findIndex(function (p) { return p.id === idEditando; });
    if (indice !== -1) {
      productos[indice] = Object.assign({ id: idEditando }, datos);
    }
  } else {
    productos.push(Object.assign({ id: Date.now() }, datos));
  }

  guardarProductos(productos);
  cancelarEdicion();
  mostrarProductos();
  mostrarMensajeProducto("Producto guardado correctamente.", false);
});

document.getElementById("btnCancelar").addEventListener("click", cancelarEdicion);

// ---------- Movements (HU-05 to HU-08) ----------

// HU-08: draw the movement history, newest first
function mostrarHistorial() {
  const movimientos = obtenerMovimientos().slice().reverse();
  const cuerpo = document.getElementById("cuerpoHistorial");
  const mensajeVacio = document.getElementById("mensajeHistorialVacio");
  const tabla = document.getElementById("tablaHistorial");

  cuerpo.innerHTML = "";
  mensajeVacio.style.display = movimientos.length === 0 ? "block" : "none";
  tabla.style.display = movimientos.length === 0 ? "none" : "table";

  movimientos.forEach(function (movimiento) {
    const fila = document.createElement("tr");
    const fecha = new Date(movimiento.fecha).toLocaleString("es-DO");
    const tipo = movimiento.tipo === "entrada" ? "Entrada" : "Salida";

    [fecha, movimiento.productoNombre, tipo, movimiento.cantidad].forEach(function (valor) {
      const celda = document.createElement("td");
      celda.textContent = valor;
      fila.appendChild(celda);
    });

    cuerpo.appendChild(fila);
  });
}

// HU-05, HU-06 and HU-07: register an entry or an exit
document.getElementById("formMovimiento").addEventListener("submit", function (evento) {
  evento.preventDefault();

  const idProducto = Number(document.getElementById("selProducto").value);
  const tipo = document.getElementById("selTipo").value;
  const cantidad = parseInt(document.getElementById("txtCantidadMovimiento").value, 10);

  const productos = obtenerProductos();
  const producto = productos.find(function (p) { return p.id === idProducto; });

  if (!producto) {
    mostrarMensaje("Primero registra un producto y selecciónalo.", true);
    return;
  }

  if (!(cantidad > 0)) {
    mostrarMensaje("La cantidad debe ser mayor que cero.", true);
    return;
  }

  // HU-07: do not allow an exit bigger than the current stock
  if (tipo === "salida" && cantidad > producto.cantidad) {
    mostrarMensaje("No hay suficiente existencia. Disponible: " + producto.cantidad, true);
    return;
  }

  // HU-05 and HU-06: update the stock
  producto.cantidad = tipo === "entrada" ? producto.cantidad + cantidad : producto.cantidad - cantidad;
  guardarProductos(productos);

  // Save the movement in the history
  const movimientos = obtenerMovimientos();
  movimientos.push({
    id: Date.now(),
    productoId: producto.id,
    productoNombre: producto.nombre,
    tipo: tipo,
    cantidad: cantidad,
    fecha: new Date().toISOString()
  });
  guardarMovimientos(movimientos);

  mostrarProductos();
  mostrarHistorial();
  mostrarMensaje("Movimiento registrado. Existencia actual: " + producto.cantidad, false);
  document.getElementById("txtCantidadMovimiento").value = "";
});

// ---------- Search and filter events (HU-09) ----------

document.getElementById("txtBuscar").addEventListener("input", mostrarProductos);
document.getElementById("selFiltroCategoria").addEventListener("change", mostrarProductos);
document.getElementById("btnLimpiarFiltros").addEventListener("click", function () {
  document.getElementById("txtBuscar").value = "";
  document.getElementById("selFiltroCategoria").value = "";
  mostrarProductos();
});

// ---------- Start ----------
mostrarProductos();
mostrarHistorial();