// pins.js
// ─────────────────────────────────────────────────────────────────────────────
// Renders 3D protest pins on the globe that:
//  • Are planted on the surface (not floating) and rotate with the globe
//  • Look 3D — a tapered cone shaft + sphere head, like a real map pin
//  • Filter by era: clicking a timeline rail era shows all protests from
//    that era's year up to (but not including) the next era's year
//  • Update the #pin-total counter in the header
//
// USAGE in main.js:
//   import { loadPins } from './pins.js'
//   const { setEra } = loadPins(globe, protests)
//   // globe = { scene, camera } returned by initGlobe()
//   // protests = array of { city, year, lat, lon, movement, description, ... }
//
// PROTEST DATA SHAPE:
//   {
//     city: "Birmingham",
//     year: 1963,
//     lat: 33.5186,
//     lon: -86.8104,
//     movement: "Civil Rights",
//     description: "..."
//   }
//
// NOTE: Firestore-approved protests won't have lat/lon unless you geocode them.
// See GEOCODING NOTE at the bottom of this file.
// ─────────────────────────────────────────────────────────────────────────────

import * as THREE from "three"
import { openPanel } from "./protestPanel.js"

// Timeline era boundaries — must match data-era values in your HTML
// Each era shows protests from its year up to (not including) the next era's year
const ERAS = [1848, 1913, 1936, 1963, 1968, 1989, 2011, 2020]

// Find which era range a protest year falls into
function getEraForYear(year) {
  for (let i = ERAS.length - 1; i >= 0; i--) {
    if (year >= ERAS[i]) return ERAS[i]
  }
  return ERAS[0]
}

// Get the end year for a given era (exclusive)
function getEraEnd(eraStart) {
  const idx = ERAS.indexOf(eraStart)
  return idx < ERAS.length - 1 ? ERAS[idx + 1] : 9999
}

// Convert lat/lon to a 3D position on a sphere of given radius
function latLonToVec3(lat, lon, radius = 1.0) {
  const phi   = (90 - lat)  * (Math.PI / 180)
  const theta = (lon + 180) * (Math.PI / 180)
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
     radius * Math.cos(phi),
     radius * Math.sin(phi) * Math.sin(theta)
  )
}

// Build a single 3D pin mesh (cone shaft + sphere head)
// The pin points outward from the origin so it stands perpendicular to the globe surface
function buildPin(color = 0xff3333) {
  const group = new THREE.Group()

  // Shaft — a tapered cone, tip at bottom (touching surface), wide end up
  const shaftGeo = new THREE.CylinderGeometry(
    0.004,   // top radius (base of head)
    0.001,   // bottom radius (tip, planted in globe)
    0.06,    // height
    8        // segments
  )
  const shaftMat = new THREE.MeshPhongMaterial({
    color,
    shininess: 80,
    specular: new THREE.Color(0xffffff),
  })
  const shaft = new THREE.Mesh(shaftGeo, shaftMat)
  shaft.position.y = 0.03   // center the cone so tip is at y=0
  group.add(shaft)

  // Head — sphere sitting on top of shaft
  const headGeo = new THREE.SphereGeometry(0.012, 12, 12)
  const headMat = new THREE.MeshPhongMaterial({
    color,
    shininess: 120,
    specular: new THREE.Color(0xffffff),
    emissive: new THREE.Color(color).multiplyScalar(0.15),
  })
  const head = new THREE.Mesh(headGeo, headMat)
  head.position.y = 0.068   // sit on top of shaft
  group.add(head)

  return group
}

// Movement → pin color map
const MOVEMENT_COLORS = {
  "Civil Rights":                   0xff4444,
  "Labour / Workers' Rights":       0xff8800,
  "Anti-War / Peace":               0x44aaff,
  "Women's Rights / Feminism":      0xff44aa,
  "LGBTQ+ Rights":                  0xaa44ff,
  "Environmental / Climate":        0x44dd88,
  "Anti-Colonialism / Independence":0xffcc00,
  "Democracy / Anti-Authoritarian": 0x00ccff,
  "Racial Justice":                 0xff6633,
  "Economic Justice":               0xffaa33,
  "Student Movement":               0x88ddff,
  "Indigenous Rights":              0xcc8844,
  "Other":                          0xcccccc,
}

function colorForMovement(movement) {
  return MOVEMENT_COLORS[movement] ?? 0xff3333
}

export function loadPins(globe, protests) {
  console.log('[pins.js] loadPins() called with', protests.length, 'protests')
  console.log('[pins.js] Protests:', protests)
  
  const { scene, camera } = globe
  console.log('[pins.js] Scene:', scene, 'Camera:', camera)

  // ── CLICK DETECTION ───────────────────────────────────────────────────────
  const raycaster = new THREE.Raycaster()
  const mouse     = new THREE.Vector2()

  window.addEventListener("click", e => {
    // Ignore clicks on UI elements
    if (e.target !== document.getElementById("globe-canvas")) return

    const rect = e.target.getBoundingClientRect()
    mouse.x =  ((e.clientX - rect.left)  / rect.width)  * 2 - 1
    mouse.y = -((e.clientY - rect.top)   / rect.height) * 2 + 1

    raycaster.setFromCamera(mouse, camera)

    // Collect all meshes from visible pin groups
    const meshes = []
    for (const { group, protest } of pinObjects) {
      if (!group.visible) continue
      group.traverse(child => {
        if (child.isMesh) {
          child.userData.protest = protest
          meshes.push(child)
        }
      })
    }

    const hits = raycaster.intersectObjects(meshes)
    if (hits.length > 0) {
      const protest = hits[0].object.userData.protest
      if (protest) openPanel(protest)
    }
  })

  // Pointer cursor on hover
  window.addEventListener("mousemove", e => {
    if (e.target !== document.getElementById("globe-canvas")) return

    const rect = e.target.getBoundingClientRect()
    mouse.x =  ((e.clientX - rect.left)  / rect.width)  * 2 - 1
    mouse.y = -((e.clientY - rect.top)   / rect.height) * 2 + 1

    raycaster.setFromCamera(mouse, camera)

    const meshes = []
    for (const { group } of pinObjects) {
      if (!group.visible) continue
      group.traverse(child => { if (child.isMesh) meshes.push(child) })
    }

    const hits = raycaster.intersectObjects(meshes)
    document.getElementById("globe-canvas").style.cursor = hits.length > 0 ? "pointer" : "default"
  })

  // Group that will hold ALL pin groups — we rotate this with the earth
  const pinsRoot = new THREE.Group()
  scene.add(pinsRoot)

  // Store built pin data for filtering
  const pinObjects = []   // { group, protest, eraStart }

  // Build a pin for every protest that has lat/lon
  for (const protest of protests) {
    // Support both 'lon' and 'long' field names
    const lon = protest.lon ?? protest.long
    if (protest.lat == null || lon == null) continue

    const eraStart = getEraForYear(Number(protest.year))
    const color    = colorForMovement(protest.movement)
    const pinGroup = buildPin(color)

    // Position: place at surface, then orient so Y-axis points away from globe center
    const surfacePos = latLonToVec3(protest.lat, lon, 1.0)
    pinGroup.position.copy(surfacePos)

    // Align pin's local Y axis to the outward normal (surfacePos is already the unit normal)
    pinGroup.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),   // pin's default up
      surfacePos.clone().normalize() // outward normal at this point
    )

    pinsRoot.add(pinGroup)
    pinObjects.push({ group: pinGroup, protest, eraStart })
  }

  // ── ERA FILTERING ─────────────────────────────────────────────────────────
  let activeEra = ERAS[0]   // default to first era

  function showEra(eraYear) {
    activeEra = eraYear
    const eraEnd = getEraEnd(eraYear)
    let visible = 0

    for (const { group, protest } of pinObjects) {
      const show = protest.year >= eraYear && protest.year < eraEnd
      group.visible = show
      if (show) visible++
    }

    // Update header counter
    const counter = document.getElementById("pin-total")
    if (counter) counter.textContent = visible

    // Update active state on rail
    document.querySelectorAll(".rail-era").forEach(el => {
      el.classList.toggle("active", parseInt(el.dataset.era) === eraYear)
    })
  }

  // Wire up timeline rail clicks
  document.querySelectorAll(".rail-era").forEach(el => {
    el.addEventListener("click", () => showEra(parseInt(el.dataset.era)))
  })

  // Show first era on load
  showEra(ERAS[0])

  // ── ROTATION SYNC ─────────────────────────────────────────────────────────
  // globe.js returns { scene, camera, earth } — we use earth directly.
  // Fallback: scan scene for the earth mesh if earth wasn't passed.
  const earthMesh = globe.earth ?? scene.children.find(
    c => c.isMesh && c.geometry?.type === "SphereGeometry"
  )

  ;(function loop() {
    requestAnimationFrame(loop)
    if (earthMesh) pinsRoot.rotation.copy(earthMesh.rotation)
  })()

  // ── PUBLIC API ─────────────────────────────────────────────────────────────
  return {
    setEra: showEra,
    getPins: () => pinObjects,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GEOCODING NOTE
// ─────────────────────────────────────────────────────────────────────────────
// Protests submitted via the modal only have a city name, not lat/lon.
// When a submission is approved and moved to /protests in Firestore, you'll
// need to add lat/lon to the document. Two options:
//
// Option A — Manual (good for small volumes)
//   Look up lat/lon and add them in the Firebase console when approving.
//
// Option B — Cloud Function geocoding (recommended)
//   Use the Google Maps Geocoding API in your approval Cloud Function:
//
//   const { Client } = require("@googlemaps/google-maps-services-js")
//   const maps = new Client()
//
//   exports.onApprove = functions.firestore
//     .document("submissions/{id}")
//     .onUpdate(async (change, context) => {
//       const after = change.after.data()
//       if (after.status !== "approved") return null
//
//       const geo = await maps.geocode({
//         params: { address: after.city, key: process.env.MAPS_API_KEY }
//       })
//       const { lat, lng } = geo.data.results[0].geometry.location
//
//       return admin.firestore()
//         .collection("protests")
//         .doc(context.params.id)
//         .set({ ...after, lat, lon: lng, approvedAt: FieldValue.serverTimestamp() })
//     })
// ─────────────────────────────────────────────────────────────────────────────