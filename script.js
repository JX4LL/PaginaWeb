/* ==================================
   FUNCIÓN: MENSAJE DE BIENVENIDA
================================== */
function mostrarMensaje() {
    alert("¡Bienvenido a esta página web!");
}

/* ==================================
   FUNCIÓN: SERVICIOS
================================== */
function mostrarServicio(servicio) {
    alert("Seleccionaste: " + servicio);
}

/* ==================================
   CALCULADORA
================================== */
function obtenerNumeros() {
    let numero1 = parseFloat(document.getElementById("numero1").value);
    let numero2 = parseFloat(document.getElementById("numero2").value);
    return [numero1, numero2];
}

function sumar() {
    let numeros = obtenerNumeros();
    let resultado = numeros[0] + numeros[1];
    mostrarResultado(resultado);
}

function restar() {
    let numeros = obtenerNumeros();
    let resultado = numeros[0] - numeros[1];
    mostrarResultado(resultado);
}

function multiplicar() {
    let numeros = obtenerNumeros();
    let resultado = numeros[0] * numeros[1];
    mostrarResultado(resultado);
}

function dividir() {
    let numeros = obtenerNumeros();
    if (numeros[1] === 0) {
        alert("No es posible dividir entre cero.");
        return;
    }
    let resultado = numeros[0] / numeros[1];
    mostrarResultado(resultado);
}

function mostrarResultado(resultado) {
    document.getElementById("resultado").innerText = "Resultado: " + resultado;
}

/* ==================================
   GALERÍA (LIGHTBOX)
================================== */
function ampliarImagen(imagen) {
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxCaption = document.getElementById("lightbox-caption");
    if (!lightbox || !lightboxImg) return;

    const figura = imagen.closest(".galeria-item");
    const caption = figura ? figura.querySelector("figcaption") : null;
    lightboxImg.src = imagen.src;
    lightboxImg.alt = imagen.alt || "";
    if (lightboxCaption) {
        lightboxCaption.textContent = caption ? caption.textContent : (imagen.alt || "");
    }
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
}

(function initGaleriaLightbox() {
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const closeBtn = lightbox ? lightbox.querySelector(".lightbox-close") : null;
    if (!lightbox || !lightboxImg) return;

    function abrirLightbox(img, captionText) {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt || "";
        if (lightboxCaption) {
            lightboxCaption.textContent = captionText || img.alt || "";
        }
        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");
    }

    function cerrarLightbox() {
        lightbox.classList.remove("is-open");
        lightbox.setAttribute("aria-hidden", "true");
        lightboxImg.src = "";
        if (lightboxCaption) {
            lightboxCaption.textContent = "";
        }
    }

    document.querySelectorAll(".galeria-item").forEach((item) => {
        const img = item.querySelector("img");
        const caption = item.querySelector("figcaption");
        if (!img) return;
        item.setAttribute("tabindex", "0");
        item.setAttribute("role", "button");
        item.setAttribute("aria-label", "Ampliar imagen: " + (img.alt || "de la galería"));
        item.addEventListener("click", () => abrirLightbox(img, caption ? caption.textContent : ""));
        item.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                abrirLightbox(img, caption ? caption.textContent : "");
            }
        });
    });

    if (closeBtn) {
        closeBtn.addEventListener("click", cerrarLightbox);
    }

    lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) {
            cerrarLightbox();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && lightbox.classList.contains("is-open")) {
            cerrarLightbox();
        }
    });
})();

const nombrePerfil = document.getElementById("profileUserName");
const botonCerrarSesion = document.getElementById("logoutButton");

function actualizarMenuCuenta(sesion) {
    const usuario = sesion && sesion.user;
    document.querySelectorAll("[data-auth-link]").forEach(enlace => {
        enlace.hidden = Boolean(usuario);
    });
    if (botonCerrarSesion) {
        botonCerrarSesion.hidden = !usuario;
    }

    if (nombrePerfil) {
        if (usuario) {
            const metadatos = usuario.user_metadata || {};
            nombrePerfil.textContent = [
                metadatos.nombre,
                metadatos.segundo_nombre,
                metadatos.apellidos
            ]
                .filter(parte => typeof parte === "string" && parte.trim())
                .join(" ") || sessionStorage.getItem("nombreUsuario") || usuario.email;
            nombrePerfil.hidden = false;
        } else {
            nombrePerfil.textContent = "";
            nombrePerfil.hidden = true;
        }
    }
}

if (document.querySelector(".profile-menu")) {
    supabaseClient.auth.onAuthStateChange((_evento, sesion) => {
        actualizarMenuCuenta(sesion);
    });
}

if (botonCerrarSesion) {
    botonCerrarSesion.addEventListener("click", async function() {
        botonCerrarSesion.disabled = true;
        try {
            const { error } = await supabaseClient.auth.signOut();
            if (error) {
                console.error("Error al cerrar sesión en Supabase:", error);
                alert("No se pudo cerrar sesión: " + error.message);
                return;
            }

            sessionStorage.removeItem("nombreUsuario");
            window.location.href = "index.html";
        } catch (error) {
            console.error("Error de conexión al cerrar sesión:", error);
            alert("No se pudo cerrar sesión. Intenta de nuevo.");
        } finally {
            botonCerrarSesion.disabled = false;
        }
    });
}

(function initListaDeCompras() {
    const formulario = document.getElementById("shoppingListForm");
    const contenido = document.getElementById("shoppingListContent");
    const avisoSesion = document.getElementById("shoppingListAuthRequired");
    const lista = document.getElementById("shoppingListItems");
    const mensaje = document.getElementById("shoppingListMessage");
    const entrada = document.getElementById("shoppingListItem");
    if (!formulario || !contenido || !avisoSesion || !lista || !mensaje || !entrada) return;

    let claveAlmacenamiento = "";

    function mostrarArticulos(articulos) {
        lista.replaceChildren();
        articulos.forEach((articulo, indice) => {
            const elemento = document.createElement("li");
            const texto = document.createElement("span");
            const botonEliminar = document.createElement("button");

            texto.textContent = articulo;
            botonEliminar.type = "button";
            botonEliminar.textContent = "Eliminar";
            botonEliminar.setAttribute("aria-label", "Eliminar " + articulo);
            botonEliminar.addEventListener("click", () => {
                articulos.splice(indice, 1);
                guardarArticulos(articulos);
            });

            elemento.append(texto, botonEliminar);
            lista.appendChild(elemento);
        });
    }

    function guardarArticulos(articulos) {
        try {
            localStorage.setItem(claveAlmacenamiento, JSON.stringify(articulos));
            mostrarArticulos(articulos);
            mensaje.textContent = articulos.length ? "" : "Tu lista está vacía.";
        } catch (error) {
            console.error("No se pudo guardar la lista de compras:", error);
            mensaje.textContent = "No se pudo guardar la lista en este navegador.";
        }
    }

    function mostrarSesion(sesion) {
        const usuario = sesion && sesion.user;
        avisoSesion.hidden = Boolean(usuario);
        contenido.hidden = !usuario;
        if (!usuario) {
            claveAlmacenamiento = "";
            return;
        }

        claveAlmacenamiento = "listaDeCompras:" + usuario.id;
        try {
            const datos = localStorage.getItem(claveAlmacenamiento);
            const articulos = datos ? JSON.parse(datos) : [];
            if (!Array.isArray(articulos) || articulos.some(articulo => typeof articulo !== "string")) {
                throw new Error("El formato guardado de la lista no es válido.");
            }
            mostrarArticulos(articulos);
            mensaje.textContent = articulos.length ? "" : "Tu lista está vacía.";
        } catch (error) {
            console.error("No se pudo cargar la lista de compras:", error);
            mensaje.textContent = "No se pudo cargar la lista guardada en este navegador.";
        }
    }

    formulario.addEventListener("submit", evento => {
        evento.preventDefault();
        const articulo = entrada.value.trim();
        if (!articulo || !claveAlmacenamiento) return;

        let articulos;
        try {
            const guardados = localStorage.getItem(claveAlmacenamiento);
            articulos = guardados ? JSON.parse(guardados) : [];
            if (!Array.isArray(articulos) || articulos.some(elemento => typeof elemento !== "string")) {
                throw new Error("El formato guardado de la lista no es válido.");
            }
        } catch (error) {
            console.error("No se pudo leer la lista de compras:", error);
            mensaje.textContent = "No se pudo actualizar la lista guardada.";
            return;
        }

        articulos.push(articulo);
        guardarArticulos(articulos);
        entrada.value = "";
        entrada.focus();
    });

    supabaseClient.auth.onAuthStateChange((_evento, sesion) => {
        mostrarSesion(sesion);
    });

    supabaseClient.auth.getSession().then(({ data, error }) => {
        if (error) {
            console.error("No se pudo verificar la sesión:", error);
            mensaje.textContent = "No se pudo verificar tu sesión. Recarga la página para intentarlo de nuevo.";
            return;
        }
        mostrarSesion(data.session);
    });
})();

const PRODUCT_CART_STORAGE_PREFIX = "carritoProductos:";
const PENDING_CART_PRODUCT_KEY = "productoPendienteCarrito";

function isValidCartProduct(producto) {
    return Boolean(
        producto &&
        typeof producto.id === "string" &&
        typeof producto.nombre === "string" &&
        typeof producto.descripcion === "string" &&
        typeof producto.imagen === "string" &&
        Number.isFinite(producto.precio) &&
        producto.precio > 0
    );
}

function readUserCart(userId) {
    const stored = localStorage.getItem(PRODUCT_CART_STORAGE_PREFIX + userId);
    const products = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(products) || products.some(producto =>
        !isValidCartProduct(producto) ||
        !Number.isInteger(producto.cantidad) ||
        producto.cantidad < 1
    )) {
        throw new Error("El formato guardado del carrito no es válido.");
    }
    return products;
}

function saveUserCart(userId, products) {
    localStorage.setItem(PRODUCT_CART_STORAGE_PREFIX + userId, JSON.stringify(products));
}

function addProductToUserCart(userId, producto) {
    if (!isValidCartProduct(producto)) {
        throw new Error("La información del producto no es válida.");
    }

    const products = readUserCart(userId);
    const existing = products.find(item => item.id === producto.id);
    if (existing) {
        existing.cantidad += 1;
    } else {
        products.push({ ...producto, cantidad: 1 });
    }
    saveUserCart(userId, products);
}

(function initProductDetailDialog() {
    const dialog = document.getElementById("productDetailDialog");
    const modalImage = document.getElementById("productModalImage");
    const modalCategory = document.getElementById("productModalCategory");
    const modalTitle = document.getElementById("productModalTitle");
    const modalDescription = document.getElementById("productModalDescription");
    const modalPrice = document.getElementById("productModalPrice");
    const modalMessage = document.getElementById("productModalMessage");
    const loginPrompt = document.getElementById("productModalLoginPrompt");
    const buyNowButton = document.getElementById("productBuyNowButton");
    const addCartButton = document.getElementById("productAddCartButton");
    const closeButton = document.getElementById("productModalClose");
    if (!dialog || !modalImage || !modalCategory || !modalTitle || !modalDescription ||
        !modalPrice || !modalMessage || !loginPrompt || !buyNowButton || !addCartButton || !closeButton) return;

    let productoSeleccionado = null;

    function abrirDetalles(producto) {
        productoSeleccionado = producto;
        modalImage.src = producto.imagen;
        modalImage.alt = producto.nombre;
        modalCategory.textContent = producto.categoria;
        modalTitle.textContent = producto.nombre;
        modalDescription.textContent = producto.descripcion;
        modalPrice.textContent = new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: "COP",
            maximumFractionDigits: 0
        }).format(producto.precio);
        modalMessage.textContent = "";
        loginPrompt.hidden = true;
        dialog.showModal();
    }

    async function continuarCompra(tipoAccion) {
        if (!productoSeleccionado) return;

        let sesion;
        try {
            const resultado = await supabaseClient.auth.getSession();
            if (resultado.error) throw resultado.error;
            sesion = resultado.data.session;
        } catch (error) {
            console.error("No se pudo verificar la sesión para comprar:", error);
            modalMessage.textContent = "No se pudo verificar tu sesión. Intenta de nuevo.";
            return;
        }

        if (!sesion || !sesion.user) {
            try {
                sessionStorage.setItem(PENDING_CART_PRODUCT_KEY, JSON.stringify({
                    accion: tipoAccion,
                    producto: productoSeleccionado
                }));
                modalMessage.textContent = "Necesitas iniciar sesión para continuar.";
                loginPrompt.hidden = false;
            } catch (error) {
                console.error("No se pudo guardar el producto pendiente:", error);
                modalMessage.textContent = "No se pudo guardar el producto. Intenta de nuevo.";
            }
            return;
        }

        try {
            loginPrompt.hidden = true;
            addProductToUserCart(sesion.user.id, productoSeleccionado);
            sessionStorage.removeItem(PENDING_CART_PRODUCT_KEY);
            if (tipoAccion === "comprar") {
                dialog.close();
                window.location.href = "ListaDeCompras.html";
                return;
            }
            modalMessage.textContent = "Producto agregado al carrito.";
        } catch (error) {
            console.error("No se pudo agregar el producto al carrito:", error);
            modalMessage.textContent = "No se pudo guardar el producto en el carrito.";
        }
    }

    document.querySelectorAll(".product-card").forEach(card => {
        const botonDetalles = card.querySelector(".product-detail-button");
        if (!botonDetalles) return;

        botonDetalles.addEventListener("click", () => {
            const imagen = card.querySelector(".product-media img");
            const nombre = card.querySelector(".product-body h3");
            const descripcion = card.querySelector(".product-body p:not(.product-price)");
            const categoria = card.querySelector(".product-badge");
            const precio = card.querySelector(".product-price");
            if (!imagen || !nombre || !descripcion || !categoria || !precio) {
                console.error("Faltan datos para mostrar el detalle del producto.");
                return;
            }

            const producto = {
                id: imagen.getAttribute("src"),
                nombre: nombre.textContent.trim(),
                descripcion: descripcion.textContent.trim(),
                categoria: categoria.textContent.trim(),
                imagen: imagen.getAttribute("src"),
                precio: Number(precio.textContent.replace(/[^\d]/g, ""))
            };
            abrirDetalles(producto);
        });
    });

    closeButton.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", evento => {
        if (evento.target === dialog) dialog.close();
    });
    buyNowButton.addEventListener("click", () => continuarCompra("comprar"));
    addCartButton.addEventListener("click", () => continuarCompra("agregar"));
})();

(function initProductShoppingCart() {
    const lista = document.getElementById("shoppingCartItems");
    const mensaje = document.getElementById("shoppingCartMessage");
    const total = document.getElementById("shoppingCartTotal");
    const botonComprar = document.getElementById("checkoutButton");
    if (!lista || !mensaje || !total || !botonComprar) return;

    const formatoPrecio = new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    });
    let usuarioId = "";
    let mensajeEstado = "";

    function actualizarCarrito() {
        if (!usuarioId) return;

        try {
            const productos = readUserCart(usuarioId);
            lista.replaceChildren();
            let totalCarrito = 0;

            productos.forEach((producto, indice) => {
                totalCarrito += producto.precio * producto.cantidad;
                const elemento = document.createElement("li");
                const imagen = document.createElement("img");
                const informacion = document.createElement("div");
                const nombre = document.createElement("strong");
                const detalle = document.createElement("p");
                const precio = document.createElement("p");
                const botonEliminar = document.createElement("button");

                imagen.className = "shopping-cart-item-image";
                imagen.src = producto.imagen;
                imagen.alt = producto.nombre;
                imagen.loading = "lazy";
                informacion.className = "shopping-cart-item-info";
                nombre.textContent = producto.nombre;
                detalle.textContent = producto.cantidad + " × " + formatoPrecio.format(producto.precio);
                precio.textContent = "Subtotal: " + formatoPrecio.format(producto.precio * producto.cantidad);
                botonEliminar.type = "button";
                botonEliminar.textContent = "Quitar";
                botonEliminar.setAttribute("aria-label", "Quitar " + producto.nombre + " del carrito");
                botonEliminar.addEventListener("click", () => {
                    try {
                        const carritoActualizado = readUserCart(usuarioId);
                        carritoActualizado.splice(indice, 1);
                        saveUserCart(usuarioId, carritoActualizado);
                        mensajeEstado = carritoActualizado.length ? "" : "Tu carrito está vacío.";
                        actualizarCarrito();
                    } catch (error) {
                        console.error("No se pudo quitar el producto del carrito:", error);
                        mensaje.textContent = "No se pudo actualizar el carrito.";
                    }
                });

                informacion.append(nombre, detalle, precio);
                elemento.append(imagen, informacion, botonEliminar);
                lista.appendChild(elemento);
            });

            total.textContent = "Total: " + formatoPrecio.format(totalCarrito);
            botonComprar.disabled = productos.length === 0;
            mensaje.textContent = mensajeEstado || (productos.length ? "" : "Tu carrito está vacío.");
        } catch (error) {
            console.error("No se pudo cargar el carrito:", error);
            lista.replaceChildren();
            total.textContent = "";
            botonComprar.disabled = true;
            mensaje.textContent = "No se pudo cargar el carrito guardado.";
        }
    }

    function procesarProductoPendiente() {
        let pendiente;
        try {
            const datos = sessionStorage.getItem(PENDING_CART_PRODUCT_KEY);
            if (!datos) return;
            pendiente = JSON.parse(datos);
            if (!pendiente ||
                !["comprar", "agregar"].includes(pendiente.accion) ||
                !isValidCartProduct(pendiente.producto)) {
                throw new Error("El producto pendiente no tiene un formato válido.");
            }

            addProductToUserCart(usuarioId, pendiente.producto);
            sessionStorage.removeItem(PENDING_CART_PRODUCT_KEY);
            mensajeEstado = pendiente.accion === "comprar"
                ? "Producto listo en el carrito para finalizar la compra."
                : "Producto agregado al carrito.";
        } catch (error) {
            console.error("No se pudo recuperar el producto pendiente:", error);
            mensajeEstado = "No se pudo agregar el producto pendiente al carrito.";
        }
    }

    function mostrarSesion(sesion) {
        const usuario = sesion && sesion.user;
        usuarioId = usuario ? usuario.id : "";
        if (!usuarioId) {
            botonComprar.disabled = true;
            return;
        }
        procesarProductoPendiente();
        actualizarCarrito();
    }

    botonComprar.addEventListener("click", () => {
        if (!usuarioId) return;

        let productos;
        try {
            productos = readUserCart(usuarioId);
            if (!productos.length) return;
        } catch (error) {
            console.error("No se pudo confirmar el carrito:", error);
            mensaje.textContent = "No se pudo leer el carrito para confirmar la compra.";
            return;
        }

        const confirmar = window.confirm("¿Confirmas este pedido de demostración? No se realizará ningún cobro.");
        if (!confirmar) return;

        try {
            saveUserCart(usuarioId, []);
            mensajeEstado = "Pedido de demostración confirmado. No se realizó ningún cobro.";
            actualizarCarrito();
        } catch (error) {
            console.error("No se pudo finalizar el pedido de demostración:", error);
            mensaje.textContent = "No se pudo finalizar el pedido. Intenta de nuevo.";
        }
    });

    supabaseClient.auth.onAuthStateChange((_evento, sesion) => {
        mostrarSesion(sesion);
    });

    supabaseClient.auth.getSession().then(({ data, error }) => {
        if (error) {
            console.error("No se pudo verificar la sesión del carrito:", error);
            mensaje.textContent = "No se pudo verificar tu sesión. Recarga la página para intentarlo de nuevo.";
            return;
        }
        mostrarSesion(data.session);
    });
})();

/* ==================================
   ANIMACIÓN DE INICIO 3D (GLB / THREE.JS)
================================== */
(async function initAnimacionInicio3D() {
    const overlay = document.getElementById("introOverlay");
    const container = document.getElementById("horse3dContainer");
    const statusEl = document.getElementById("horse3dStatus");
    const skipBtn = document.getElementById("skipIntroBtn");
    if (!overlay || !container) return;

    const claveSesion = "pasionCaballoIntroVista";
    const MODELO_GLB_URL = "Modelos/Caballo.glb"; // Cambia esta ruta a tu archivo .glb

    if (sessionStorage.getItem(claveSesion) === "true") {
        overlay.remove();
        return;
    }

    document.body.classList.add("intro-active");

    let animFrameId = null;
    let renderer = null;
    let temporizador = null;

    function cerrarIntro() {
        if (overlay.classList.contains("is-hidden")) return;
        overlay.classList.add("is-hidden");
        document.body.classList.remove("intro-active");
        sessionStorage.setItem(claveSesion, "true");

        if (animFrameId) cancelAnimationFrame(animFrameId);
        if (temporizador) clearTimeout(temporizador);

        window.setTimeout(() => {
            if (renderer) renderer.dispose();
            overlay.remove();
        }, 900);
    }

    if (skipBtn) {
        skipBtn.addEventListener("click", cerrarIntro);
    }

    temporizador = window.setTimeout(cerrarIntro, 4800);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        cerrarIntro();
        return;
    }

    try {
        const THREE = await import("https://esm.sh/three@0.169.0");
        const { GLTFLoader } = await import("https://esm.sh/three@0.169.0/examples/jsm/loaders/GLTFLoader.js");

        const width = container.clientWidth || 640;
        const height = container.clientHeight || 320;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
        camera.position.set(0, 1.35, 4.4);
        camera.lookAt(0, 0.95, 0);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.shadowMap.enabled = true;

        // Iluminación cálida estilo campo/atardecer
        const hemiLight = new THREE.HemisphereLight(0xfffaf1, 0x243f2a, 1.35);
        scene.add(hemiLight);

        const dirLight = new THREE.DirectionalLight(0xd9b36c, 2.2);
        dirLight.position.set(3.5, 5, 4);
        dirLight.castShadow = true;
        scene.add(dirLight);

        const rimLight = new THREE.DirectionalLight(0xf6efe3, 0.8);
        rimLight.position.set(-4, 2.5, -3);
        scene.add(rimLight);

        // Suelo sutil receptor de sombra
        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(24, 12),
            new THREE.ShadowMaterial({ opacity: 0.28 })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        scene.add(ground);

        const loader = new GLTFLoader();
        const gltf = await loader.loadAsync(MODELO_GLB_URL);
        const horse = gltf.scene;

        // Centrar y escalar automáticamente el modelo a una altura cómoda (~1.8 unidades)
        const box = new THREE.Box3().setFromObject(horse);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const scale = size.y > 0 ? 1.8 / size.y : 1;

        horse.scale.setScalar(scale);
        horse.position.set(
            -center.x * scale - 2.6,
            -box.min.y * scale,
            -center.z * scale
        );

        horse.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });

        scene.add(horse);

        if (statusEl) statusEl.remove();
        container.appendChild(renderer.domElement);

        // Si el GLB trae clips de animación (ej. galope/trote), reproducir el primero
        let mixer = null;
        if (gltf.animations && gltf.animations.length > 0) {
            mixer = new THREE.AnimationMixer(horse);
            const action = mixer.clipAction(gltf.animations[0]);
            action.play();
        }

        const clock = new THREE.Clock();
        const startX = horse.position.x;
        const endX = 2.8;
        const baseY = horse.position.y;

        function animate() {
            animFrameId = requestAnimationFrame(animate);
            const delta = clock.getDelta();
            const elapsed = clock.getElapsedTime();

            if (mixer) {
                mixer.update(delta);
            } else {
                // Movimiento de avance y trote suave si el modelo no tiene animación interna
                horse.position.y = baseY + Math.abs(Math.sin(elapsed * 7)) * 0.08;
                horse.rotation.z = Math.sin(elapsed * 7) * 0.03;
            }

            // Desplazamiento gradual de izquierda a derecha
            const progreso = Math.min(elapsed / 4.2, 1);
            horse.position.x = startX + (endX - startX) * progreso;

            renderer.render(scene, camera);
        }

        animate();

        window.addEventListener("resize", () => {
            if (!renderer || !container.isConnected) return;
            const w = container.clientWidth || 640;
            const h = container.clientHeight || 320;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        });
    } catch (error) {
        console.error("No se pudo cargar el modelo 3D GLB:", error);
        if (statusEl) {
            statusEl.textContent = "Modelo 3D no disponible. Entrando al sitio...";
        }
        window.setTimeout(cerrarIntro, 900);
    }
})();