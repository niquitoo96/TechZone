
const contenedorProductos = document.getElementById(
    "contenedor-productos"
);

// Categorías de tecnología

const categorias = [
    "smartphones",
    "laptops",
    "mobile-accessories",
    "tablets"
];

// Obtener productos de la API

async function obtenerProductos() {

    try {

        contenedorProductos.textContent = "Cargando productos...";

        // Consultar todas las categorías

        const solicitudes = categorias.map(categoria =>
            fetch(`https://dummyjson.com/products/category/${categoria}`)
        );

        const respuestas = await Promise.all(solicitudes);

        // Comprobar respuestas

        if (respuestas.some(respuesta => !respuesta.ok)) {
            throw new Error("Error al consultar las categorías");
        }

        // Convertir respuestas a JSON

        const datos = await Promise.all(
            respuestas.map(respuesta => respuesta.json())
        );

        // Unificar todos los productos

        const productos = datos.flatMap(dato => dato.products);

        // Mostrar productos

        mostrarProductos(productos);

    } catch (error) {

        console.error(error);

        contenedorProductos.textContent =
            "No se pudieron cargar los productos.";

    }
}


// Mostrar productos en pantalla

function mostrarProductos(productos) {

    contenedorProductos.innerHTML = "";

    productos.forEach(producto => {

        const tarjeta = document.createElement("article");

        tarjeta.classList.add("producto-card");

        const imagen = document.createElement("img");
        imagen.src = producto.thumbnail;
        imagen.alt = producto.title;
        imagen.loading = "lazy";

        const titulo = document.createElement("h3");
        titulo.textContent = producto.title;

        const descripcion = document.createElement("p");
        descripcion.textContent = producto.description;

        const precio = document.createElement("p");

        precio.textContent = new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD"
        }).format(producto.price);

        const botonAgregar = document.createElement("button");
        botonAgregar.textContent = "Agregar al carrito";
        botonAgregar.classList.add("btn-agregar");

        botonAgregar.addEventListener("click", () => {
            agregarAlCarrito(producto);
        });

        tarjeta.append(
            imagen,
            titulo,
            descripcion,
            precio,
            botonAgregar
        );

        contenedorProductos.appendChild(tarjeta);

    });

}


// Ejecutar función

obtenerProductos();


let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

function guardarCarrito() {
    localStorage.setItem("carrito", JSON.stringify(carrito));
}

function agregarAlCarrito(producto) {
    const productoExistente = carrito.find(
        item => item.id === producto.id
    );

    if (productoExistente) {
        productoExistente.cantidad++;
    } else {
        carrito.push({
            id: producto.id,
            titulo: producto.title,
            precio: producto.price,
            imagen: producto.thumbnail,
            cantidad: 1
        });
    }

    guardarCarrito();
    actualizarCarrito();
}



function actualizarCarrito() {
    const listaCarrito = document.getElementById("lista-carrito");
    const contadorCarrito = document.getElementById("contador-carrito");
    const totalCarrito = document.getElementById("total-carrito");

    listaCarrito.innerHTML = "";

    let total = 0;
    let cantidadTotal = 0;

    if (carrito.length === 0) {
        listaCarrito.textContent = "Tu carrito está vacío.";
    }

    carrito.forEach(producto => {
        const subtotal = producto.precio * producto.cantidad;

        total += subtotal;
        cantidadTotal += producto.cantidad;

        const elemento = document.createElement("div");
        elemento.classList.add("item-carrito");

        const imagen = document.createElement("img");
        imagen.src = producto.imagen;
        imagen.alt = producto.titulo;
        imagen.classList.add("imagen-carrito");

        const nombre = document.createElement("h3");
        nombre.textContent = producto.titulo;

        const precio = document.createElement("p");
        precio.textContent = `Precio: $${producto.precio.toFixed(2)}`;

        const subtotalTexto = document.createElement("p");
        subtotalTexto.textContent = `Subtotal: $${subtotal.toFixed(2)}`;

        const controles = document.createElement("div");
        controles.classList.add("controles-cantidad");

        const botonMenos = document.createElement("button");
        botonMenos.textContent = "−";
        botonMenos.setAttribute("aria-label", "Disminuir cantidad");

        botonMenos.addEventListener("click", () => {
            modificarCantidad(producto.id, -1);
        });

        const cantidad = document.createElement("span");
        cantidad.textContent = producto.cantidad;

        const botonMas = document.createElement("button");
        botonMas.textContent = "+";
        botonMas.setAttribute("aria-label", "Aumentar cantidad");

        botonMas.addEventListener("click", () => {
            modificarCantidad(producto.id, 1);
        });

        controles.append(botonMenos, cantidad, botonMas);

        const botonEliminar = document.createElement("button");
        botonEliminar.textContent = "Eliminar";

        botonEliminar.addEventListener("click", () => {
            eliminarDelCarrito(producto.id);
        });

        elemento.append(
            imagen,
            nombre,
            precio,
            controles,
            subtotalTexto,
            botonEliminar
        );

        listaCarrito.appendChild(elemento);
    });

    contadorCarrito.textContent = cantidadTotal;
    totalCarrito.textContent = total.toFixed(2);
}

function modificarCantidad(id, cambio) {
    const producto = carrito.find(item => item.id === id);

    if (!producto) return;

    producto.cantidad += cambio;

    if (producto.cantidad <= 0) {
        eliminarDelCarrito(id);
        return;
    }

    guardarCarrito();
    actualizarCarrito();
}


function eliminarDelCarrito(id) {
    carrito = carrito.filter(producto => producto.id !== id);

    guardarCarrito();
    actualizarCarrito();
}actualizarCarrito();



const botonCarrito = document.getElementById("btn-carrito");
const modalCarrito = document.getElementById("carrito-modal");
const botonCerrar = document.getElementById("cerrar-carrito");

botonCarrito.addEventListener("click", () => {
    modalCarrito.hidden = false;
});

botonCerrar.addEventListener("click", () => {
    modalCarrito.hidden = true;
});

modalCarrito.addEventListener("click", (event) => {
    if (event.target === modalCarrito) {
        modalCarrito.hidden = true;
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        modalCarrito.hidden = true;
    }
});



const botonComprar = document.getElementById("btn-comprar");


botonComprar.addEventListener("click", () => {

    if (carrito.length === 0) {
        alert("Tu carrito está vacío.");
        return;
    }

    let resumen = "RESUMEN DE TU PEDIDO\n\n";
    let total = 0;

    carrito.forEach(producto => {
        const subtotal = producto.precio * producto.cantidad;

        resumen += `${producto.titulo}\n`;
        resumen += `Cantidad: ${producto.cantidad}\n`;
        resumen += `Subtotal: $${subtotal.toFixed(2)}\n\n`;

        total += subtotal;
    });

    resumen += "--------------------------\n";
    resumen += `TOTAL: $${total.toFixed(2)}\n\n`;
    resumen += "¿Deseás confirmar tu compra?";

    const confirmar = confirm(resumen);

    if (confirmar) {
        alert(
            "¡Gracias por comprar en TechZone!\n\n" +
            "Tu pedido fue confirmado correctamente."
        );

        carrito = [];

        guardarCarrito();
        actualizarCarrito();

        modalCarrito.hidden = true;
    }
});





const formulario = document.getElementById("formulario-contacto");
const estadoFormulario = document.getElementById("estado-formulario");
const botonEnviar = document.getElementById("btn-enviar");

formulario.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!formulario.checkValidity()) {
        formulario.reportValidity();
        return;
    }

    botonEnviar.disabled = true;
    botonEnviar.textContent = "Enviando...";
    estadoFormulario.textContent = "";

    try {
        const respuesta = await fetch(
            "https://formspree.io/f/xdegqrqw",
            {
                method: "POST",
                body: new FormData(formulario),
                headers: {
                    Accept: "application/json"
                }
            }
        );

        if (!respuesta.ok) {
            throw new Error("No se pudo enviar el mensaje");
        }

        estadoFormulario.textContent =
            "¡Mensaje enviado correctamente! Gracias por contactarnos.";

        formulario.reset();

    } catch (error) {
        estadoFormulario.textContent =
            "No se pudo enviar el mensaje. Intentá nuevamente.";

        console.error(error);

    } finally {
        botonEnviar.disabled = false;
        botonEnviar.textContent = "Enviar mensaje";
    }
});
