const configuracionesCatalogo = {
    gorras: {
        singular: "Gorra",
        prefijoImagen: "Gorra",
        busquedaApi: "cap",
        tituloApi: /\b(cap|caps|hat|hats|beanie)\b/i,
        categoriaApi: /\b(apparel|clothing|fashion|mens-shirts|tops|headwear|hats|caps)\b/i,
        descripciones: {
            1: {
                nombre: "Gorra beige con caballo bordado",
                descripcion: "Base beige con caballo bordado en negro, herradura lateral y detalles decorativos en la visera."
            },
            2: {
                nombre: "Gorra beige con bordado ecuestre",
                descripcion: "Diseño beige claro con bordado de caballo en tonos café y un distintivo lateral."
            },
            3: {
                nombre: "Gorra café oscuro con caballo bordado",
                descripcion: "Tela café oscuro con caballo y ramas bordados en beige, además de un emblema lateral."
            }
        }
    },
    sombreros: {
        singular: "Sombrero",
        prefijoImagen: "Sombrero",
        busquedaApi: "hat",
        tituloApi: /\b(hat|hats|sombrero|sombreros|cowboy|fedora)\b/i,
        categoriaApi: /\b(apparel|clothing|fashion|mens-shirts|tops|headwear|hats)\b/i,
        descripciones: {
            1: {
                nombre: "Sombrero negro vaquero",
                descripcion: "Sombrero negro de ala ancha con copa alta y una pequeña hebilla decorativa."
            },
            2: {
                nombre: "Sombrero tejido de ala ancha",
                descripcion: "Sombrero color beige tejido, con ala amplia y una banda oscura alrededor de la copa."
            },
            3: {
                nombre: "Sombrero beige clásico",
                descripcion: "Sombrero beige de ala ancha, copa marcada y banda café alrededor."
            }
        }
    },
    ponchos: {
        singular: "Poncho",
        prefijoImagen: "Poncho",
        busquedaApi: "poncho",
        tituloApi: /\b(poncho|ponchos)\b/i,
        categoriaApi: /\b(apparel|clothing|fashion|tops|ponchos)\b/i,
        descripciones: {
            1: {
                nombre: "Poncho negro con caballo",
                descripcion: "Poncho negro con ilustración de un caballo al centro y flecos blancos en el borde."
            },
            2: {
                nombre: "Poncho beige con jinete",
                descripcion: "Poncho beige claro con ilustración ecuestre, franjas de colores y flecos."
            },
            3: {
                nombre: "Poncho café de motivos ecuestres",
                descripcion: "Poncho café con figuras de caballos, franjas geométricas de colores y flecos."
            }
        }
    }
};

const PRECIOS_PRODUCTOS_COP = 100000;
const formatoPrecioCOP = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
});

const tipoCatalogo = document.body.dataset.catalogo;
const configuracion = configuracionesCatalogo[tipoCatalogo];
const cuerpoTabla = document.getElementById("productosTableBody");

function cargarImagenLocal(numero) {
    const ruta = "Productos/" + configuracion.prefijoImagen + numero + ".jpg";
    return new Promise(resolve => {
        const imagen = new Image();
        imagen.onload = () => resolve(ruta);
        imagen.onerror = () => resolve(null);
        imagen.src = ruta;
    });
}

async function buscarProductosLocales() {
    const productos = [];
    let ausenciasConsecutivas = 0;

    for (let numero = 1; numero <= 100 && ausenciasConsecutivas < 3; numero += 1) {
        const imagen = await cargarImagenLocal(numero);
        if (!imagen) {
            ausenciasConsecutivas += 1;
            continue;
        }

        ausenciasConsecutivas = 0;
        const descripcion = configuracion.descripciones[numero] || {
            nombre: configuracion.singular + " modelo " + numero,
            descripcion: configuracion.singular + " de estilo ecuestre para el campo (modelo " + numero + ")."
        };
        productos.push({
            nombre: descripcion.nombre,
            descripcion: descripcion.descripcion,
            imagen,
            precio: PRECIOS_PRODUCTOS_COP
        });
    }

    return productos;
}

function agregarCelda(fila, contenido) {
    const celda = document.createElement("td");
    celda.textContent = contenido;
    fila.appendChild(celda);
}

function mostrarProducto(producto) {
    const fila = document.createElement("tr");
    const celdaImagen = document.createElement("td");
    const imagen = document.createElement("img");
    imagen.src = producto.imagen;
    imagen.alt = producto.descripcion;
    imagen.loading = "lazy";
    celdaImagen.appendChild(imagen);
    fila.appendChild(celdaImagen);
    agregarCelda(fila, producto.nombre);
    agregarCelda(fila, producto.descripcion);
    agregarCelda(fila, formatoPrecioCOP.format(producto.precio));
    cuerpoTabla.appendChild(fila);
}

async function cargarCatalogo() {
    let productosApi = [];

    try {
        const urlApi = "https://dummyjson.com/products/search?q=" +
            encodeURIComponent(configuracion.busquedaApi) + "&limit=100";
        const respuesta = await fetch(urlApi);
        if (!respuesta.ok) {
            throw new Error("La API respondió con el estado " + respuesta.status);
        }

        const datos = await respuesta.json();
        if (!datos || !Array.isArray(datos.products)) {
            throw new Error("La respuesta de la API no tiene el formato esperado.");
        }

        productosApi = datos.products
            .filter(producto =>
                typeof producto.title === "string" &&
                typeof producto.category === "string" &&
                configuracion.tituloApi.test(producto.title) &&
                configuracion.categoriaApi.test(producto.category) &&
                typeof producto.thumbnail === "string"
            )
            .map(producto => ({
                nombre: producto.title,
                descripcion: producto.description || configuracion.singular + " de estilo ecuestre.",
                imagen: producto.thumbnail,
                precio: PRECIOS_PRODUCTOS_COP
            }));
    } catch (error) {
        console.error("No se pudieron cargar productos desde la API:", error);
    }

    const productosLocales = await buscarProductosLocales();
    const imagenesMostradas = new Set();
    cuerpoTabla.replaceChildren();

    [...productosApi, ...productosLocales].forEach(producto => {
        if (imagenesMostradas.has(producto.imagen)) return;
        imagenesMostradas.add(producto.imagen);
        mostrarProducto(producto);
    });
}

if (!configuracion || !cuerpoTabla) {
    console.error("No se encontró la configuración de esta página de productos.");
} else {
    cargarCatalogo();
}
