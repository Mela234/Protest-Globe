// protestPage.js
// ─────────────────────────────────────────────────────────────────────────────
// Runs on protest.html. Reads protest data from the URL query string,
// populates the page, and renders a Leaflet mini map.
//
// HOW NAVIGATION WORKS
// ─────────────────────
// When a pin is clicked in pins.js, navigate to:
//   protest.html?id=<protestId>
//
// For static protests.js data, the id is the array index.
// For Firestore protests, the id is the Firestore document ID.
//
// The protest data is passed via sessionStorage (avoids URL length limits
// for long descriptions / photo URLs). pins.js calls:
//   openProtestPage(protest)   ← exported from this file, called from pins.js
// ─────────────────────────────────────────────────────────────────────────────

// Movement → accent color (matches pins.js)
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

// ─── ENTRY POINT: called from pins.js when a pin is clicked ──────────────────
export function openProtestPage(protest) {
  // Store the full protest object in sessionStorage so the detail page can read it
  sessionStorage.setItem("voices_protest", JSON.stringify(protest))
  window.location.href = "protest.html"
}

// ─── PAGE RENDER ─────────────────────────────────────────────────────────────
function renderPage() {
  const raw = sessionStorage.getItem("voices_protest")
  if (!raw) {
    showError("No protest data found. Return to the atlas and click a pin.")
    return
  }

  let protest
  try { protest = JSON.parse(raw) }
  catch { showError("Could not read protest data."); return }

  const {
    city        = "Unknown location",
    year        = "—",
    movement    = "Other",
    description = "No description available.",
    photoUrl    = null,
    sourceUrl   = null,
    lat         = null,
    lon         = null,
  } = protest

  const color = MOVEMENT_COLORS[movement] ?? "#c0392b"

  // ── Apply accent color as CSS variable ──
  document.documentElement.style.setProperty("--movement-color", color)

  // ── Page title ──
  document.title = `${city} ${year} — Voices Atlas`

  // ── Hero ──
  document.getElementById("protest-city").textContent = city.toUpperCase()
  document.getElementById("protest-year").textContent = year
  document.getElementById("movement-tag").textContent = movement
  document.getElementById("hero-eyebrow").textContent = `Protest Record · ${year}`

  // ── Photo ──
  const photoPanel = document.getElementById("photo-panel")
  const photoImg   = document.getElementById("protest-photo")
  if (photoUrl) {
    photoImg.src = photoUrl
    photoImg.style.display = "block"
    photoPanel.querySelector(".no-photo-text").style.display = "none"
  } else {
    photoImg.style.display = "none"
    photoPanel.classList.add("no-photo")
  }

  // ── Description ──
  document.getElementById("protest-description").textContent = description

  // ── Source link ──
  const sourceSection = document.getElementById("source-section")
  const sourceLink    = document.getElementById("source-link")
  if (sourceUrl) {
    sourceLink.href = sourceUrl
    // Show cleaned domain as link text
    try {
      const domain = new URL(sourceUrl).hostname.replace("www.", "")
      sourceLink.textContent = domain
    } catch {
      sourceLink.textContent = "View source"
    }
    sourceSection.classList.remove("hidden")
  }

  // ── Mini map ──
  if (lat != null && lon != null) {
    loadMiniMap(lat, lon, city, color)
  } else {
    document.getElementById("map-panel").style.display = "none"
  }
}

// ─── LEAFLET MINI MAP ────────────────────────────────────────────────────────
function loadMiniMap(lat, lon, city, accentColor) {
  // Dynamically load Leaflet CSS + JS (no build step needed)
  const css = document.createElement("link")
  css.rel  = "stylesheet"
  css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
  document.head.appendChild(css)

  const script = document.createElement("script")
  script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
  script.onload = () => {
    const L   = window.L
    const map = L.map("mini-map", {
      center:          [lat, lon],
      zoom:            6,
      zoomControl:     true,
      scrollWheelZoom: false,
      attributionControl: false,
    })

    // Dark tile layer — fits the atlas aesthetic
    L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
      { maxZoom: 19 }
    ).addTo(map)

    // Custom pin marker using accent color
    const markerHtml = `
      <div style="
        width: 14px; height: 14px;
        background: ${accentColor};
        border: 2px solid #f0ebe0;
        border-radius: 50%;
        box-shadow: 0 0 0 3px ${accentColor}55, 0 2px 8px rgba(0,0,0,0.5);
      "></div>`

    const icon = L.divIcon({
      html:        markerHtml,
      className:   "",
      iconSize:    [14, 14],
      iconAnchor:  [7, 7],
    })

    L.marker([lat, lon], { icon })
      .addTo(map)
      .bindPopup(`<b>${city}</b>`, { className: "voices-popup" })
  }
  document.head.appendChild(script)
}

// ─── ERROR STATE ─────────────────────────────────────────────────────────────
function showError(msg) {
  document.querySelector("main").innerHTML = `
    <div style="
      padding: 80px 48px; text-align: center;
      font-family: 'Space Mono', monospace;
      font-size: 0.75rem; letter-spacing: 0.1em;
      color: rgba(10,10,10,0.4);
    ">
      <div style="font-family:'Bebas Neue',sans-serif;font-size:3rem;margin-bottom:16px;">
        Record Not Found
      </div>
      ${msg}<br><br>
      <a href="index.html" style="color:#c0392b;">← Return to Atlas</a>
    </div>`
}

// ─── BOOT ────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", renderPage)