import { initGlobe } from "./globe.js"
import { loadPins } from "./pins.js"
import { initAddProtestModal } from './ProtestModal.js'
import { initProtestPanel } from './protestPanel.js'

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js"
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

const globe = initGlobe()
initProtestPanel()
initAddProtestModal()

const snapshot = await getDocs(collection(db, "protests"))
const protests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))

loadPins(globe, protests)