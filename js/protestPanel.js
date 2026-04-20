// protestPanel.js
// ─────────────────────────────────────────────────────────────────────────────
// Slide-in detail panel that opens from the right when a pin is clicked.
// Stays on top of the globe — no page navigation needed.
//
// USAGE in pins.js:
//   import { initProtestPanel, openPanel } from './protestPanel.js'
//   initProtestPanel()   // call once in main.js or pins.js
//   openPanel(protest)   // call when a pin is clicked
// ─────────────────────────────────────────────────────────────────────────────

const MOVEMENT_COLORS = {
  "Civil Rights":                   "#e63333",
  "Labour / Workers' Rights":       "#e67700",
  "Anti-War / Peace":               "#2288dd",
  "Women's Rights / Feminism":      "#dd2288",
  "LGBTQ+ Rights":                  "#8833ee",
  "Environmental / Climate":        "#22bb66",
  "Anti-Colonialism / Independence":"#ddaa00",
  "Democracy / Anti-Authoritarian": "#00aadd",
  "Racial Justice":                 "#ee4422",
  "Economic Justice":               "#ee8822",
  "Student Movement":               "#4499dd",
  "Indigenous Rights":              "#aa6633",
  "Other":                          "#888888",
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
function injectStyles() {
  if (document.getElementById("pp-styles")) return
  const s = document.createElement("style")
  s.id = "pp-styles"
  s.textContent = `
    /* ── Panel overlay (dim left side slightly) ── */
    #pp-backdrop {
      position: fixed; inset: 0; z-index: 200;
      background: rgba(0,0,0,0);
      pointer-events: none;
      transition: background 0.4s ease;
    }
    #pp-backdrop.open {
      background: rgba(0,0,0,0.25);
      pointer-events: all;
    }

    /* ── Slide panel ── */
    #pp-panel {
      position: fixed;
      top: 0; right: 0; bottom: 0;
      z-index: 201;
      width: min(480px, 100vw);
      background: #080e1a;
      border-left: 3px solid var(--pp-accent, #e63333);
      transform: translateX(100%);
      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      display: flex; flex-direction: column;
      overflow: hidden;
    }
    #pp-panel.open {
      transform: translateX(0);
    }

    /* ── Close button ── */
    #pp-close {
      position: absolute; top: 18px; right: 20px; z-index: 10;
      background: none; border: none; cursor: pointer;
      color: rgba(200,220,255,0.4); font-size: 1rem;
      line-height: 1; padding: 6px;
      transition: color 0.2s;
    }
    #pp-close:hover { color: rgba(200,220,255,0.9); }

    /* ── Photo strip ── */
    #pp-photo-wrap {
      position: relative;
      height: 200px; flex-shrink: 0;
      background: #040a14;
      overflow: hidden;
    }
    #pp-photo {
      width: 100%; height: 100%;
      object-fit: cover;
      display: block;
      filter: grayscale(25%) contrast(1.1);
      opacity: 0.85;
    }
    /* Gradient fade into panel body */
    #pp-photo-wrap::after {
      content: "";
      position: absolute; bottom: 0; left: 0; right: 0;
      height: 80px;
      background: linear-gradient(to bottom, transparent, #080e1a);
      pointer-events: none;
    }
    /* Diagonal accent slash */
    #pp-photo-wrap::before {
      content: "";
      position: absolute; bottom: -1px; right: -1px;
      width: 0; height: 0;
      border-style: solid;
      border-width: 0 0 60px 80px;
      border-color: transparent transparent #080e1a transparent;
      z-index: 2;
    }
    #pp-photo-wrap.no-photo {
      display: flex; align-items: center; justify-content: center;
      height: 80px;
    }
    .pp-no-photo-text {
      font-family: 'Space Mono', monospace;
      font-size: 0.55rem; letter-spacing: 0.14em; text-transform: uppercase;
      color: rgba(255,255,255,0.1);
    }

    /* ── Scrollable body ── */
    #pp-body {
      flex: 1;
      overflow-y: auto;
      padding: 24px 28px 32px;
      scrollbar-width: thin;
      scrollbar-color: rgba(100,160,255,0.15) transparent;
    }

    /* ── Eyebrow ── */
    .pp-eyebrow {
      font-family: 'Space Mono', monospace;
      font-size: 0.55rem; letter-spacing: 0.2em; text-transform: uppercase;
      color: var(--pp-accent, #e63333);
      margin-bottom: 10px;
      display: flex; align-items: center; gap: 10px;
    }
    .pp-eyebrow::after {
      content: ""; flex: 1; max-width: 60px; height: 1px;
      background: var(--pp-accent, #e63333); opacity: 0.4;
    }

    /* ── City + Year ── */
    #pp-city {
      font-family: 'Bebas Neue', sans-serif;
      font-size: clamp(2.4rem, 7vw, 3.2rem);
      line-height: 0.88;
      color: #e8f2ff;
      letter-spacing: 0.03em;
    }
    #pp-year {
      font-family: 'Bebas Neue', sans-serif;
      font-size: clamp(2.4rem, 7vw, 3.2rem);
      line-height: 0.88;
      color: var(--pp-accent, #e63333);
      display: block;
    }

    /* ── Movement tag ── */
    .pp-movement-tag {
      display: inline-flex; align-items: center; gap: 7px;
      margin-top: 18px; margin-bottom: 24px;
      padding: 6px 14px;
      background: var(--pp-accent, #e63333);
      font-family: 'Space Mono', monospace;
      font-size: 0.58rem; letter-spacing: 0.12em; text-transform: uppercase;
      color: #f0ebe0; font-weight: 700;
    }
    .pp-movement-tag::before {
      content: ""; width: 6px; height: 6px;
      background: #f0ebe0; border-radius: 50%; flex-shrink: 0;
    }

    /* ── Divider ── */
    .pp-rule {
      height: 1px;
      background: rgba(100,160,255,0.1);
      margin: 20px 0;
    }

    /* ── Section label ── */
    .pp-section-label {
      font-family: 'Space Mono', monospace;
      font-size: 0.52rem; letter-spacing: 0.2em; text-transform: uppercase;
      color: rgba(140,190,255,0.35);
      margin-bottom: 10px;
      display: flex; align-items: center; gap: 8px;
    }
    .pp-section-label::before {
      content: ""; width: 20px; height: 2px;
      background: var(--pp-accent, #e63333); opacity: 0.6;
    }

    /* ── Description ── */
    #pp-description {
      font-family: 'Playfair Display', serif;
      font-size: 0.95rem; line-height: 1.8;
      color: rgba(200,220,255,0.8);
    }

    /* ── Mini map ── */
    #pp-map-wrap {
      margin-top: 24px;
      border: 1px solid rgba(100,160,255,0.12);
      overflow: hidden;
      position: relative;
    }
    #pp-map {
      height: 180px;
      width: 100%;
    }
    /* Override Leaflet defaults to fit dark theme */
    #pp-map .leaflet-tile-pane { filter: brightness(0.9); }

    /* ── Source link ── */
    #pp-source-wrap {
      margin-top: 20px;
    }
    #pp-source-wrap.hidden { display: none; }
    #pp-source-link {
      font-family: 'Space Mono', monospace;
      font-size: 0.6rem; letter-spacing: 0.1em;
      color: var(--pp-accent, #e63333);
      text-decoration: none;
      display: inline-flex; align-items: center; gap: 8px;
      transition: gap 0.2s;
      word-break: break-all;
    }
    #pp-source-link:hover { gap: 14px; }
    #pp-source-link::after { content: "→"; flex-shrink: 0; }

    /* ── Stagger reveal for panel contents ── */
    .pp-reveal {
      opacity: 0;
      transform: translateX(16px);
    }
    #pp-panel.open .pp-reveal {
      animation: ppReveal 0.5s cubic-bezier(0.22,1,0.36,1) forwards;
    }
    #pp-panel.open .pp-reveal:nth-child(1) { animation-delay: 0.12s; }
    #pp-panel.open .pp-reveal:nth-child(2) { animation-delay: 0.20s; }
    #pp-panel.open .pp-reveal:nth-child(3) { animation-delay: 0.28s; }
    #pp-panel.open .pp-reveal:nth-child(4) { animation-delay: 0.36s; }
    #pp-panel.open .pp-reveal:nth-child(5) { animation-delay: 0.44s; }
    #pp-panel.open .pp-reveal:nth-child(6) { animation-delay: 0.52s; }
    @keyframes ppReveal {
      to { opacity: 1; transform: translateX(0); }
    }

    @media (max-width: 520px) {
      #pp-panel { width: 100vw; border-left: none; border-top: 3px solid var(--pp-accent, #e63333); }
    }
  `
  document.head.appendChild(s)
}

// ─── BUILD HTML ───────────────────────────────────────────────────────────────
function buildPanel() {
  if (document.getElementById("pp-panel")) return

  document.body.insertAdjacentHTML("beforeend", `
    <div id="pp-backdrop"></div>

    <aside id="pp-panel" role="complementary" aria-label="Protest detail">
      <button id="pp-close" aria-label="Close panel">✕</button>

      <!-- Photo strip -->
      <div id="pp-photo-wrap">
        <img id="pp-photo" src="" alt="Protest photo" style="display:none">
        <div class="pp-no-photo-text">No image on record</div>
      </div>

      <!-- Scrollable body -->
      <div id="pp-body">

        <!-- City + Year -->
        <div class="pp-reveal">
          <div class="pp-eyebrow" id="pp-eyebrow">Protest Record</div>
          <div id="pp-city">—</div>
          <span id="pp-year">—</span>
        </div>

        <!-- Movement tag -->
        <div class="pp-reveal">
          <div class="pp-movement-tag" id="pp-movement-tag">—</div>
        </div>

        <div class="pp-rule pp-reveal"></div>

        <!-- Description -->
        <div class="pp-reveal">
          <div class="pp-section-label">Account</div>
          <p id="pp-description">—</p>
        </div>

        <!-- Mini map -->
        <div class="pp-reveal" id="pp-map-wrap">
          <div class="pp-section-label" style="margin-top:20px;">Location</div>
          <div id="pp-map"></div>
        </div>

        <!-- Source -->
        <div class="pp-reveal" id="pp-source-wrap">
          <div class="pp-rule"></div>
          <div class="pp-section-label">Read more</div>
          <a id="pp-source-link" href="#" target="_blank" rel="noopener">View source</a>
        </div>

      </div>
    </aside>
  `)
}

// ─── MAP STATE (track instance to destroy on reopen) ─────────────────────────
let mapInstance = null

function destroyMap() {
  if (mapInstance) {
    mapInstance.remove()
    mapInstance = null
  }
  // Clear the map container so Leaflet can reinit into it
  const el = document.getElementById("pp-map")
  if (el) el.innerHTML = ""
}

function loadMap(lat, lon, city, accentColor) {
  destroyMap()

  function init() {
    const L = window.L
    mapInstance = L.map("pp-map", {
      center:             [lat, lon],
      zoom:               5,
      zoomControl:        false,
      scrollWheelZoom:    false,
      attributionControl: false,
      dragging:           false,
    })

    L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
      { maxZoom: 19 }
    ).addTo(mapInstance)

    const icon = window.L.divIcon({
      html: `<div style="
        width:12px;height:12px;
        background:${accentColor};
        border:2px solid #e8f2ff;
        border-radius:50%;
        box-shadow:0 0 0 3px ${accentColor}55;
      "></div>`,
      className: "",
      iconSize:    [12, 12],
      iconAnchor:  [6, 6],
    })

    L.marker([lat, lon], { icon }).addTo(mapInstance)

    // Force redraw after panel transition finishes
    setTimeout(() => mapInstance?.invalidateSize(), 460)
  }

  if (window.L) {
    init()
  } else {
    // Load Leaflet once
    if (!document.getElementById("leaflet-css")) {
      const css  = document.createElement("link")
      css.id     = "leaflet-css"
      css.rel    = "stylesheet"
      css.href   = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
      document.head.appendChild(css)
    }
    if (!document.getElementById("leaflet-js")) {
      const js   = document.createElement("script")
      js.id      = "leaflet-js"
      js.src     = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
      js.onload  = init
      document.head.appendChild(js)
    }
  }
}

// ─── OPEN / CLOSE ─────────────────────────────────────────────────────────────
export function openPanel(protest) {
  const {
    city        = "Unknown",
    year        = "—",
    movement    = "Other",
    description = "No description available.",
    photoUrl    = null,
    sourceUrl   = null,
    lat         = null,
    lon         = null,
  } = protest

  const color = MOVEMENT_COLORS[movement] ?? "#e63333"

  // Apply accent color
  document.getElementById("pp-panel").style.setProperty("--pp-accent", color)
  document.getElementById("pp-panel").style.borderLeftColor = color

  // Reset reveal animations by toggling open off/on
  const panel = document.getElementById("pp-panel")
  panel.classList.remove("open")

  // Populate
  document.getElementById("pp-eyebrow").textContent     = `Protest Record · ${year}`
  document.getElementById("pp-city").textContent        = city.toUpperCase()
  document.getElementById("pp-year").textContent        = year
  document.getElementById("pp-movement-tag").textContent = movement

  // Photo
  const photoWrap = document.getElementById("pp-photo-wrap")
  const photoImg  = document.getElementById("pp-photo")
  photoWrap.classList.remove("no-photo")
  if (photoUrl) {
    photoImg.src           = photoUrl
    photoImg.style.display = "block"
    photoWrap.querySelector(".pp-no-photo-text").style.display = "none"
    photoWrap.style.height = "200px"
  } else {
    photoImg.style.display = "none"
    photoWrap.querySelector(".pp-no-photo-text").style.display = ""
    photoWrap.classList.add("no-photo")
    photoWrap.style.height = "80px"
  }

  // Description
  document.getElementById("pp-description").textContent = description

  // Source
  const sourceWrap = document.getElementById("pp-source-wrap")
  const sourceLink = document.getElementById("pp-source-link")
  if (sourceUrl) {
    sourceLink.href = sourceUrl
    try {
      sourceLink.textContent = new URL(sourceUrl).hostname.replace("www.", "")
    } catch {
      sourceLink.textContent = "View source"
    }
    sourceWrap.classList.remove("hidden")
  } else {
    sourceWrap.classList.add("hidden")
  }

  // Map
  const mapWrap = document.getElementById("pp-map-wrap")
  if (lat != null && lon != null) {
    mapWrap.style.display = ""
    // Slight delay so panel is visible before Leaflet measures dimensions
    setTimeout(() => loadMap(lat, lon, city, color), 80)
  } else {
    mapWrap.style.display = "none"
    destroyMap()
  }

  // Open
  requestAnimationFrame(() => {
    panel.classList.add("open")
    document.getElementById("pp-backdrop").classList.add("open")
    document.body.style.overflow = "hidden"
  })
}

export function closePanel() {
  document.getElementById("pp-panel").classList.remove("open")
  document.getElementById("pp-backdrop").classList.remove("open")
  document.body.style.overflow = ""
  setTimeout(destroyMap, 460)   // destroy map after transition
}

// ─── WIRE EVENTS ──────────────────────────────────────────────────────────────
function wireEvents() {
  document.getElementById("pp-close").addEventListener("click", closePanel)
  document.getElementById("pp-backdrop").addEventListener("click", closePanel)
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closePanel()
  })
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
export function initProtestPanel() {
  injectStyles()
  buildPanel()
  wireEvents()
}