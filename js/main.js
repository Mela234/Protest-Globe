console.log('[main.js] Script loading...')

import { initGlobe, loadProtests } from "./globe.js"
import { loadPins } from "./pins.js"
import { initAddProtestModal } from './ProtestModal.js'
import { initProtestPanel } from './protestPanel.js'

import { initializeApp, getApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js"
import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"

console.log('[main.js] All imports successful')

const firebaseConfig = {
  apiKey: "AIzaSyBZyidiN9rxO_7ywQHAsRVqgCAA5tozEb0",
  authDomain: "voice-atlas-db282.firebaseapp.com",
  projectId: "voice-atlas-db282",
  storageBucket: "voice-atlas-db282.firebasestorage.app",
  messagingSenderId: "364443078675",
  appId: "1:364443078675:web:529cda836cbc9df9f56fe6"
}

console.log('[main.js] Initializing Firebase...')
console.log('[main.js] Firebase config:', firebaseConfig)

let app, db

try {
  // Check if Firebase app already exists (for HMR/reloads)
  try {
    app = getApp()
    console.log('[main.js] Firebase app already initialized, using existing instance')
  } catch (err) {
    // App doesn't exist, create it
    console.log('[main.js] Creating new Firebase app...')
    app = initializeApp(firebaseConfig)
    console.log('[main.js] Firebase app initialized:', app)
  }
  
  db = getFirestore(app)
  console.log('[main.js] Firestore instance created:', db)
  console.log('[main.js] Firebase initialized successfully')
} catch (err) {
  console.error('[main.js] ERROR during Firebase initialization:', err)
  console.error('[main.js] Error message:', err.message)
  console.error('[main.js] Error code:', err.code)
  throw err
}

console.log('[main.js] Calling initGlobe()...')
const globe = initGlobe()
console.log('[main.js] initGlobe() returned:', globe)

console.log('[main.js] Initializing protest panel...')
initProtestPanel()
console.log('[main.js] Initializing add protest modal...')
initAddProtestModal()

console.log('[main.js] Fetching protests from Firebase...')
const snapshot = await getDocs(collection(db, "protests"))
const protests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
console.log('[main.js] Fetched', protests.length, 'protests')
console.log('[main.js] Protests data:', protests)

protests.forEach((protest, index) => {
  console.log(`[main.js] Protest ${index}:`, {
    id: protest.id,
    lat: protest.lat,
    lon: protest.lon,
    title: protest.title,
    allKeys: Object.keys(protest)
  })
})

console.log('[main.js] Loading protests to globe...')
await loadProtests(globe.scene, globe.earth, db)
console.log('[main.js] Protests loaded')

console.log('[main.js] Loading pins...')
loadPins(globe, protests)
console.log('[main.js] All initialization complete!')