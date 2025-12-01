// js/app.js

document.addEventListener("DOMContentLoaded", () => {
    let map;
    const visitedPlaces = new Set();
    let completionShown = false;
    let selectedPlace = null;

    // --- Referencias DOM ---

    // Auth
    const authScreen = document.getElementById("auth-screen");
    const appContent = document.getElementById("app-content");
    const authInput = document.getElementById("auth-input");
    const authButton = document.getElementById("auth-button");
    const authError = document.getElementById("auth-error");

    // Lateral
    const tripListEl = document.getElementById("trip-list");
    const visitedCountEl = document.getElementById("visited-count");
    const totalCountEl = document.getElementById("total-count");
    const finalMessageEl = document.getElementById("final-message");

    // Tarjeta previa (abajo sobre el mapa)
    const placePreviewEl = document.getElementById("place-preview");
    const placePreviewTitleEl = document.getElementById("place-preview-title");
    const placePreviewLocationEl = document.getElementById(
        "place-preview-location"
    );
    const placePreviewDescriptionEl = document.getElementById(
        "place-preview-description"
    );
    const placePreviewCloseBtn = document.getElementById("place-preview-close");
    const openGalleryBtn = document.getElementById("open-gallery");

    // Modal galería
    const modalOverlay = document.getElementById("gallery-modal");
    const modalCloseBtn = document.getElementById("modal-close");
    const galleryTitleEl = document.getElementById("gallery-title");
    const galleryLocationEl = document.getElementById("gallery-location");
    const galleryMainImageEl = document.getElementById("gallery-main-image"); // se sustituye en runtime
    const galleryCaptionEl = document.getElementById("gallery-caption");
    const galleryThumbsEl = document.getElementById("gallery-thumbs");

    // --- Miniatura genérica de vídeo (opción B) ---
    const FALLBACK_VIDEO_THUMB =
        "data:image/svg+xml;utf8," +
        encodeURIComponent(`
<svg width="300" height="170" viewBox="0 0 300 170" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#111827"/>
      <stop offset="1" stop-color="#1f2937"/>
    </linearGradient>
  </defs>
  <rect width="300" height="170" rx="16" fill="url(#g)"/>
  <circle cx="150" cy="85" r="42" fill="#111827" stroke="#e5e7eb" stroke-width="2"/>
  <polygon points="140,65 140,105 170,85" fill="#e5e7eb"/>
</svg>`);

    // Generación de miniatura de vídeo: única implementación más abajo.
    // Se usa la función definida más abajo (una sola definición), así
    // evitamos duplicar código y problemas de shadowing.

    // --- Inicio de la app tras contraseña correcta ---

    function initApp() {
        totalCountEl.textContent = PLACES.length.toString();
        updateVisitedCounter();
        initMap();
        initSidebar();
        initModal();
    }

    // --- Lógica de contraseña sencilla ---

    function handleAuth() {
        const value = authInput.value.trim();
        if (value === "031221") {
            authError.textContent = "";
            authScreen.classList.add("hidden");
            appContent.classList.remove("hidden");
            initApp();
        } else {
            authError.textContent = "Contraseña incorrecta, prueba otra vez ♥";
            authInput.value = "";
            authInput.focus();
        }
    }

    authButton.addEventListener("click", handleAuth);

    authInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            handleAuth();
        }
    });

    // --- Mapa ---

    function initMap() {
        // Centro aprox. Península + Marruecos
        map = L.map("map", {
            scrollWheelZoom: true
        }).setView([39.5, -5.5], 5);

        // Capa de mapa base (Carto Voyager)
        L.tileLayer(
            "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
            {
                maxZoom: 19,
                attribution: "&copy; OpenStreetMap &copy; CARTO"
            }
        ).addTo(map);

        // Marcadores
        PLACES.forEach((place) => {
            const marker = L.marker(place.coords).addTo(map);

            const popupHtml = `
        <div style="font-size: 0.85rem;">
          <strong>${place.title}</strong><br />
          <span style="color:#9ca3af">${place.label}</span><br />
          <button
            type="button"
            class="popup-open-preview-btn"
            data-place-id="${place.id}"
            style="
              margin-top: 0.35rem;
              padding: 0.2rem 0.6rem;
              font-size: 0.8rem;
              border-radius: 999px;
              border: none;
              cursor: pointer;
              background:#4f46e5;
              color:white;
            "
          >
            Ver ficha
          </button>
        </div>
      `;

            marker.bindPopup(popupHtml);
        });

        // Botón "Ver ficha" del popup blanco -> abre galería
        map.on("popupopen", (e) => {
            const popupEl = e.popup.getElement();
            if (!popupEl) return;

            const btn = popupEl.querySelector(".popup-open-preview-btn");
            if (!btn) return;

            btn.addEventListener("click", (ev) => {
                ev.preventDefault();
                const placeId = btn.getAttribute("data-place-id");
                const place = PLACES.find((p) => p.id === placeId);
                if (place) {
                    openGalleryForPlace(place);
                    map.closePopup();
                }
            });
        });

        // Cerrar ficha negra abajo
        placePreviewCloseBtn.addEventListener("click", () => {
            hidePlacePreview();
        });

        // Botón "Ver recuerdos" de la ficha (desde la lista lateral)
        openGalleryBtn.addEventListener("click", () => {
            if (selectedPlace) {
                openGalleryForPlace(selectedPlace);
            }
        });
    }

    // --- Sidebar / lista de lugares agrupados por "group" ---

    function initSidebar() {
        tripListEl.innerHTML = "";

        // Agrupar por group
        const groupsMap = new Map(); // { groupId -> { title, places: [] } }

        PLACES.forEach((place) => {
            const groupId = place.group || place.id;
            if (!groupsMap.has(groupId)) {
                const groupTitle =
                    groupId.charAt(0).toUpperCase() + groupId.slice(1);
                groupsMap.set(groupId, {
                    title: groupTitle,
                    places: []
                });
            }
            groupsMap.get(groupId).places.push(place);
        });

        // Construir DOM
        groupsMap.forEach((groupData, groupId) => {
            const groupLi = document.createElement("li");
            groupLi.className = "trip-group";

            const headerBtn = document.createElement("button");
            headerBtn.type = "button";
            headerBtn.className = "trip-group-header";
            headerBtn.innerHTML = `
            <span class="trip-group-title">${groupData.title}</span>
            <span class="trip-group-chevron">▸</span>
        `;
            groupLi.appendChild(headerBtn);

            const subList = document.createElement("ul");
            subList.className = "trip-sublist";
            subList.dataset.groupId = groupId;

            groupData.places.forEach((place) => {
                const li = document.createElement("li");
                li.className = "trip-item";
                li.dataset.placeId = place.id;

                li.innerHTML = `
                <div class="trip-item-title">${place.title}</div>
                <div class="trip-item-label">${place.label}</div>
            `;

                li.addEventListener("click", () => {
                    const items = tripListEl.querySelectorAll(".trip-item");
                    items.forEach((item) => item.classList.remove("active"));
                    li.classList.add("active");

                    if (map && place.coords) {
                        map.setView(place.coords, 6, { animate: true });
                    }
                    showPlacePreview(place);
                });

                subList.appendChild(li);
            });

            // Estado inicial: plegado
            groupLi.classList.add("collapsed");
            subList.style.display = "none";

            groupLi.appendChild(subList);
            tripListEl.appendChild(groupLi);

            headerBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                const isCollapsed = groupLi.classList.toggle("collapsed");
                subList.style.display = isCollapsed ? "none" : "block";

                const chev = headerBtn.querySelector(".trip-group-chevron");
                if (chev) {
                    chev.textContent = isCollapsed ? "▸" : "▾";
                }
            });
        });
    }

    // --- Ficha previa (tarjeta sobre el mapa) ---

    function showPlacePreview(place) {
        if (!place) return;
        selectedPlace = place;

        placePreviewTitleEl.textContent = place.title;
        placePreviewLocationEl.textContent = place.label;
        placePreviewDescriptionEl.textContent = place.description || "";
        placePreviewEl.classList.remove("hidden");
    }

    function hidePlacePreview() {
        placePreviewEl.classList.add("hidden");
        selectedPlace = null;

        const items = tripListEl.querySelectorAll(".trip-item");
        items.forEach((item) => item.classList.remove("active"));
    }

    // --- Modal / galería de imágenes ---

    function initModal() {
        modalCloseBtn.addEventListener("click", closeModal);

        modalOverlay.addEventListener("click", (e) => {
            if (e.target === modalOverlay) {
                closeModal();
            }
        });

        document.addEventListener("keydown", (e) => {
            if (
                e.key === "Escape" &&
                modalOverlay.classList.contains("visible")
            ) {
                closeModal();
            }
        });
    }

    // --- Abrir galería con miniaturas (imagen o vídeo) ---

    function openGalleryForPlace(place) {
        // Lista de medios (imágenes/vídeos) limpia, sin huecos
        const mediaList = Array.isArray(place && place.images)
            ? place.images.filter((src) => !!src)
            : [];

        if (!place || mediaList.length === 0) {
            console.warn("Lugar sin imágenes definidas o válidas:", place);
            return;
        }

        // Títulos / textos
        galleryTitleEl.textContent = place.title;
        galleryLocationEl.textContent = place.label;
        galleryCaptionEl.textContent = place.description || "";

        // Limpiamos miniaturas
        galleryThumbsEl.innerHTML = "";

        mediaList.forEach((src, index) => {
            const isVideo = src.toLowerCase().endsWith(".mp4");

            const thumbDiv = document.createElement("div");
            thumbDiv.className = "thumb";
            if (index === 0) {
                thumbDiv.classList.add("active");
            }

            // Siempre usamos <img> para la miniatura (también para vídeos)
            const thumbImg = document.createElement("img");
            thumbImg.alt = isVideo
                ? `${place.title} vídeo ${index + 1}`
                : `${place.title} foto ${index + 1}`;

            if (isVideo) {
                // Intentamos generar una portada automática del vídeo
                generateVideoThumbnail(src, thumbImg);
            } else {
                // Imagen normal
                thumbImg.src = src;
            }

            thumbDiv.appendChild(thumbImg);
            galleryThumbsEl.appendChild(thumbDiv);

            // Al hacer click en la miniatura -> mostrar en grande
            thumbDiv.addEventListener("click", () => {
                setMainMedia(src, place, index);

                // Marcar miniatura activa
                const allThumbs = galleryThumbsEl.querySelectorAll(".thumb");
                allThumbs.forEach((t) => t.classList.remove("active"));
                thumbDiv.classList.add("active");
            });
        });

        // Medio principal por defecto = primer elemento válido
        setMainMedia(mediaList[0], place, 0);

        // Mostrar modal
        modalOverlay.classList.add("visible");

        // Marcar lugar como visitado
        visitedPlaces.add(place.id);
        updateVisitedCounter();
        checkCompletion();
    }

    /**
     * Genera una miniatura estática a partir del primer frame del vídeo
     * y la pone como src del <img> de la miniatura.
     */
    function generateVideoThumbnail(videoSrc, imgElement) {
        const video = document.createElement("video");
        video.src = videoSrc;
        video.crossOrigin = "anonymous";
        video.muted = true;
        video.playsInline = true;
        video.preload = "auto";

        let settled = false;

        const cleanup = () => {
            try {
                video.pause();
                video.removeAttribute("src");
                video.load();
            } catch (e) { }
            try {
                video.remove();
            } catch (e) { }
        };

        const setFallback = () => {
            if (settled) return;
            settled = true;
            imgElement.src = FALLBACK_VIDEO_THUMB;
            cleanup();
        };

        const tryDraw = () => {
            if (settled) return;
            try {
                const width = 160;
                const ratio =
                    video.videoWidth && video.videoHeight
                        ? video.videoHeight / video.videoWidth
                        : 9 / 16;
                const height = Math.round(width * ratio);

                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(video, 0, 0, width, height);

                const dataURL = canvas.toDataURL("image/jpeg");
                imgElement.src = dataURL;
                settled = true;
            } catch (err) {
                console.warn("No se pudo generar miniatura del vídeo:", err);
                setFallback();
            } finally {
                cleanup();
            }
        };

        const onLoaded = () => {
            // Intentamos avanzar un poco para evitar frames en negro
            try {
                if (video.duration && video.duration > 0) {
                    video.currentTime = Math.min(0.3, Math.max(0.05, video.duration / 10));
                } else {
                    video.currentTime = 0.1;
                }
            } catch (e) { }

            const onSeeked = () => {
                tryDraw();
                video.removeEventListener("seeked", onSeeked);
            };

            video.addEventListener("seeked", onSeeked);

            // Fallback: si no se seekea, intentamos dibujar pasados 700ms
            setTimeout(() => {
                if (!settled) tryDraw();
            }, 700);
        };

        video.addEventListener("loadeddata", onLoaded);
        video.addEventListener("error", setFallback);

        // Inicio carga
        video.load();

        // Último recurso: después de 3s ponemos fallback
        setTimeout(() => {
            if (!settled) setFallback();
        }, 3000);
    }

    /**
     * Pone en grande una imagen o un vídeo, según la extensión.
     * Usa el contenedor donde está el #gallery-main-image.
     */
    function setMainMedia(src, place, index) {
        if (!src) return;

        const wrapper =
            (galleryMainImageEl && galleryMainImageEl.parentElement) ||
            document.querySelector(".main-image-wrapper") ||
            document.getElementById("gallery-main-wrapper") ||
            document.getElementById("gallery");

        if (!wrapper) return;

        // Limpiamos el contenedor principal
        wrapper.innerHTML = "";

        const isVideo = src.toLowerCase().endsWith(".mp4");

        if (isVideo) {
            const videoEl = document.createElement("video");
            videoEl.src = src;
            videoEl.controls = true;
            videoEl.style.width = "100%";
            videoEl.style.height = "100%";
            videoEl.style.objectFit = "contain";
            wrapper.appendChild(videoEl);
        } else {
            const imgEl = document.createElement("img");
            imgEl.src = src;
            imgEl.alt = `${place.title} foto ${index + 1}`;
            imgEl.id = "gallery-main-image";
            imgEl.style.width = "100%";
            imgEl.style.height = "100%";
            imgEl.style.objectFit = "contain";
            wrapper.appendChild(imgEl);
        }

        // El texto de descripción lo dejamos igual
        galleryCaptionEl.textContent = place.description || "";
    }

    function closeModal() {
        modalOverlay.classList.remove("visible");
    }

    function updateVisitedCounter() {
        visitedCountEl.textContent = visitedPlaces.size.toString();
    }

    function checkCompletion() {
        if (!completionShown && visitedPlaces.size === PLACES.length) {
            completionShown = true;
            finalMessageEl.classList.add("visible");
        }
    }
});