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
  const canvas = document.getElementById("globe-canvas")
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  )
  camera.position.z = 3

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(window.devicePixelRatio)

  /* lights */
  scene.add(new THREE.AmbientLight(0x404040, 1.5))
  const directional = new THREE.DirectionalLight(0xffffff, 1)
  directional.position.set(5, 3, 5)
  scene.add(directional)

  /* stars */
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

  /* earth */
  const loader = new THREE.TextureLoader()
  const earthTex = loader.load(
    "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_atmos_2048.jpg"
  )

  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 64),
    new THREE.MeshPhongMaterial({ map: earthTex })
  )
  scene.add(earth)

  /* atmosphere */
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

  /* ── COUNTRY BORDERS ── */
  // Low-res GeoJSON (~120 KB). Swap the URL for a higher-res file if desired:
  // 110m (low) → https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json  (TopoJSON – needs conversion)
  // We use the plain GeoJSON from naturalearth-mirror instead:
  const BORDERS_URL =
    "https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson"

  let borderLines = null

  fetch(BORDERS_URL)
    .then(r => r.json())
    .then(geojson => {
      borderLines = buildBorderLines(geojson)
      // Sync rotation with earth so they spin together
      borderLines.rotation.copy(earth.rotation)
      scene.add(borderLines)
    })
    .catch(err => console.warn("Could not load country borders:", err))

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

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
  })

  loadProtests(scene, earth)

return { scene, camera, earth }
}

import { initializeApp }  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js"
import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"

const firebaseConfig = {
  apiKey: "AIzaSyBZyidiN9rxO_7ywQHAsRVqgCAA5tozEb0",
  authDomain: "voice-atlas-db282.firebaseapp.com",
  projectId: "voice-atlas-db282",
  storageBucket: "voice-atlas-db282.firebasestorage.app",
  messagingSenderId: "364443078675",
  appId: "1:364443078675:web:529cda836cbc9df9f56fe6"
}

const app = initializeApp(firebaseConfig)
const db  = getFirestore(app)

async function loadProtests(scene, earth) {
  const snapshot = await getDocs(collection(db, "protests"))

  snapshot.forEach(docSnap => {
    const d = docSnap.data()

    // Skip if no coordinates
    if (d.lat == null || d.lon == null) return

    const pos = latLonToVec3(d.lat, d.lon)

    // Glowing dot
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.012, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff4444 })
    )
    dot.position.copy(pos)
    dot.userData = d   // store protest data for click detection later
    earth.add(dot)     // attach to earth so it rotates with it
  })
}