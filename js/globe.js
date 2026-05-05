import * as THREE from "three"

// Convert lat/lon degrees to a 3D point on a sphere of given radius
function latLonToVec3(lat, lon, radius = 1.015) {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lon + 180) * (Math.PI / 180)
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
     radius * Math.cos(phi),
     radius * Math.sin(phi) * Math.sin(theta)
  )
}

// Build THREE.LineSegments from a GeoJSON FeatureCollection
function buildBorderLines(geojson) {
  const positions = []

  function processRing(ring) {
    for (let i = 0; i < ring.length - 1; i++) {
      const [lon1, lat1] = ring[i]
      const [lon2, lat2] = ring[i + 1]
      const v1 = latLonToVec3(lat1, lon1)
      const v2 = latLonToVec3(lat2, lon2)
      positions.push(v1.x, v1.y, v1.z)
      positions.push(v2.x, v2.y, v2.z)
    }
  }

  for (const feature of geojson.features) {
    const geom = feature.geometry
    if (!geom) continue
    if (geom.type === "Polygon") {
      for (const ring of geom.coordinates) processRing(ring)
    } else if (geom.type === "MultiPolygon") {
      for (const poly of geom.coordinates)
        for (const ring of poly) processRing(ring)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3))
  const mat = new THREE.LineBasicMaterial({
    color: 0xaaddff,
    transparent: true,
    opacity: 0.35,
    linewidth: 1           // only > 1 with WebGL2 + line ext; 1 is safe everywhere
  })
  return new THREE.LineSegments(geo, mat)
}

export function initGlobe() {
  console.log('[globe.js] initGlobe() called')
  
  const canvas = document.getElementById("globe-canvas")
  console.log('[globe.js] Canvas found:', canvas)
  
  if (!canvas) {
    console.error('[globe.js] ERROR: Canvas element not found!')
    return null
  }
  
  console.log('[globe.js] Creating THREE.Scene...')
  const scene = new THREE.Scene()
  
  console.log('[globe.js] Creating camera...')
  const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  )
  camera.position.z = 3

  console.log('[globe.js] Creating WebGL renderer...')
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  console.log('[globe.js] Renderer created:', renderer)
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(window.devicePixelRatio)
  console.log('[globe.js] Renderer size set to:', window.innerWidth, 'x', window.innerHeight)

  /* lights */
  console.log('[globe.js] Adding lights...')
  scene.add(new THREE.AmbientLight(0x404040, 1.5))
  const directional = new THREE.DirectionalLight(0xffffff, 1)
  directional.position.set(5, 3, 5)
  scene.add(directional)

  /* stars */
  console.log('[globe.js] Creating stars...')
  const starGeo = new THREE.BufferGeometry()
  const starCount = 8000
  const positions = new Float32Array(starCount * 3)
  for (let i = 0; i < starCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 2000
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3))
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 1 })
  )
  scene.add(stars)
  console.log('[globe.js] Stars added')

  /* earth */
  console.log('[globe.js] Loading earth texture...')
  const loader = new THREE.TextureLoader()
  const earthTex = loader.load(
    "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_atmos_2048.jpg",
    (texture) => console.log('[globe.js] Earth texture loaded successfully'),
    undefined,
    (error) => console.error('[globe.js] Error loading earth texture:', error)
  )

  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 64),
    new THREE.MeshPhongMaterial({ map: earthTex })
  )
  scene.add(earth)
  console.log('[globe.js] Earth mesh added')

  /* atmosphere */
  console.log('[globe.js] Creating atmosphere...')
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.03, 64, 64),
    new THREE.MeshPhongMaterial({
      color: 0x0099ff,
      transparent: true,
      opacity: 0.15,
      side: THREE.BackSide
    })
  )
  scene.add(atmosphere)
  console.log('[globe.js] Atmosphere added')

  /* ── COUNTRY BORDERS ── */
  // Low-res GeoJSON (~120 KB). Swap the URL for a higher-res file if desired:
  // 110m (low) → https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json  (TopoJSON – needs conversion)
  // We use the plain GeoJSON from naturalearth-mirror instead:
  console.log('[globe.js] Fetching country borders...')
  const BORDERS_URL =
    "https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson"

  let borderLines = null

  fetch(BORDERS_URL)
    .then(r => r.json())
    .then(geojson => {
      console.log('[globe.js] Country borders loaded, creating line segments...')
      borderLines = buildBorderLines(geojson)
      // Sync rotation with earth so they spin together
      borderLines.rotation.copy(earth.rotation)
      scene.add(borderLines)
      console.log('[globe.js] Border lines added to scene')
    })
    .catch(err => {
      console.warn("[globe.js] Could not load country borders:", err)
    })

  /* ── ZOOM-BASED BORDER OPACITY ──
     Borders fade in below z = 2.5 (zoomed in) and fade out above z = 3.5 */
  function updateBorderOpacity() {
    if (!borderLines) return
    const z = camera.position.z
    // opacity: 0 at z≥3.5, full (0.55) at z≤2.2
    const t = 1 - Math.min(1, Math.max(0, (z - 2.2) / 1.3))
    borderLines.material.opacity = t * 0.55
  }

  /* mouse controls */
  let dragging = false
  let prev = { x: 0, y: 0 }
  canvas.addEventListener("mousedown", e => {
    dragging = true
    prev = { x: e.clientX, y: e.clientY }
  })
  canvas.addEventListener("mousemove", e => {
    if (!dragging) return
    const dx = e.clientX - prev.x
    const dy = e.clientY - prev.y
    earth.rotation.y += dx * 0.005
    earth.rotation.x += dy * 0.005
    atmosphere.rotation.copy(earth.rotation)
    if (borderLines) borderLines.rotation.copy(earth.rotation)
    prev = { x: e.clientX, y: e.clientY }
  })
  canvas.addEventListener("mouseup", () => (dragging = false))
  canvas.addEventListener("wheel", e => {
    camera.position.z += e.deltaY * 0.01
    camera.position.z = Math.max(1.4, Math.min(10, camera.position.z))
  })

  /* animation */
  console.log('[globe.js] Starting animation loop...')
  function animate() {
    requestAnimationFrame(animate)
    earth.rotation.y += 0.0007
    if (borderLines) {
      borderLines.rotation.copy(earth.rotation)
    }
    stars.rotation.y += 0.0001
    atmosphere.material.opacity = 0.15 + 0.05 * Math.sin(Date.now() * 0.001)
    updateBorderOpacity()
    renderer.render(scene, camera)
  }
  animate()
  console.log('[globe.js] Animation loop started')

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
  })

  console.log('[globe.js] Returning globe object with scene, camera, earth')
  return { scene, camera, earth }
}

import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"

export async function loadProtests(scene, earth, db) {
  console.log('[globe.js] loadProtests() called with db:', db)
  const snapshot = await getDocs(collection(db, "protests"))
  console.log('[globe.js] Fetched', snapshot.docs.length, 'documents from protests collection')

  let dotsAdded = 0
  let dotsSkipped = 0

  snapshot.forEach((docSnap, index) => {
    const d = docSnap.data()
    // Support both 'lon' and 'long' field names
    const lon = d.lon ?? d.long
    console.log(`[globe.js] Processing protest ${index}:`, d)
    console.log(`[globe.js] Protest keys:`, Object.keys(d))
    console.log(`[globe.js] lat value:`, d.lat, 'type:', typeof d.lat)
    console.log(`[globe.js] lon value:`, lon, 'type:', typeof lon)

    // Skip if no coordinates
    if (d.lat == null || lon == null) {
      console.log(`[globe.js] Skipping protest ${index} - missing coordinates (lat: ${d.lat}, lon: ${lon})`)
      console.log(`[globe.js] Available fields in this protest:`, d)
      dotsSkipped++
      return
    }

    console.log(`[globe.js] Adding dot for protest ${index} at (${d.lat}, ${lon})`)
    const pos = latLonToVec3(d.lat, lon)

    // Glowing dot
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.012, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff4444 })
    )
    dot.position.copy(pos)
    dot.userData = d   // store protest data for click detection later
    earth.add(dot)     // attach to earth so it rotates with it
    dotsAdded++
  })

  console.log(`[globe.js] loadProtests completed: ${dotsAdded} dots added, ${dotsSkipped} skipped`)
}