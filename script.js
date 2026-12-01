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
