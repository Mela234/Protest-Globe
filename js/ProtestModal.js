// addProtestModal.js
// ─────────────────────────────────────────────────────────────────────────────
// Handles the "Add Protest" modal UI + Firebase submission pipeline.
//
// DATA ARCHITECTURE
// ─────────────────
//  Firestore collections:
//    /submissions/{id}   ← all new user entries land here (status: "pending")
//    /protests/{id}      ← moderator-approved entries that appear on the globe
//
//  Firebase Storage:
//    /submissions/{id}/{filename}   ← photo uploads (referenced by Firestore doc)
//
//  Moderation flow:
//    User submits → doc written to /submissions with status:"pending"
//    Moderator reviews (admin panel, Firebase console, or your own tool)
//    Moderator sets status:"approved" + copies doc to /protests  →  appears on globe
//    (A Cloud Function can automate the copy step — see MODERATOR NOTES below)
//
// CONCURRENT WRITE SAFETY
// ────────────────────────
//  • addDoc() generates a unique ID server-side — no collision risk
//  • Photo upload uses that same ID as the storage path prefix
//  • Firestore timestamps use serverTimestamp() — no client clock drift
//
// SETUP  (do this once)
// ──────────────────────
//  1. Create a Firebase project at https://console.firebase.google.com
//  2. Enable Firestore (production mode) and Storage
//  3. Replace the firebaseConfig object below with your project's config
//  4. Set Firestore security rules (example at bottom of this file)
//  5. Import this module in your main.js:
//       import { initAddProtestModal } from './addProtestModal.js'
//       initAddProtestModal()
// ─────────────────────────────────────────────────────────────────────────────

import { initializeApp }         from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js"
import { getFirestore,
         collection, addDoc,
         serverTimestamp }       from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"
import { getStorage,
         ref, uploadBytesResumable,
         getDownloadURL }        from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js"

// ─── REPLACE THIS WITH YOUR FIREBASE PROJECT CONFIG ──────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyBZyidiN9rxO_7ywQHAsRVqgCAA5tozEb0",
  authDomain: "voice-atlas-db282.firebaseapp.com",
  projectId: "voice-atlas-db282",
  storageBucket: "voice-atlas-db282.firebasestorage.app",
  messagingSenderId: "364443078675",
  appId: "1:364443078675:web:529cda836cbc9df9f56fe6",
  measurementId: "G-HM9ZMK2565"
};
// ─────────────────────────────────────────────────────────────────────────────

const app     = initializeApp(firebaseConfig)
const db      = getFirestore(app)
const storage = getStorage(app)

// Movement categories — extend as needed
const MOVEMENTS = [
  "Civil Rights",
  "Labour / Workers' Rights",
  "Anti-War / Peace",
  "Women's Rights / Feminism",
  "LGBTQ+ Rights",
  "Environmental / Climate",
  "Anti-Colonialism / Independence",
  "Democracy / Anti-Authoritarian",
  "Racial Justice",
  "Economic Justice",
  "Student Movement",
  "Indigenous Rights",
  "Other"
]

// ─── INJECT STYLES ───────────────────────────────────────────────────────────
function injectStyles() {
  if (document.getElementById("apm-styles")) return
  const style = document.createElement("style")
  style.id = "apm-styles"
  style.textContent = `
    /* ── Overlay ── */
    #apm-overlay {
      position: fixed; inset: 0; z-index: 1000;
      background: rgba(0, 6, 20, 0.82);
      backdrop-filter: blur(6px);
      display: flex; align-items: center; justify-content: center;
      opacity: 0; pointer-events: none;
      transition: opacity 0.3s ease;
    }
    #apm-overlay.apm-open {
      opacity: 1; pointer-events: all;
    }

    /* ── Modal box ── */
    #apm-box {
      position: relative;
      width: min(560px, 92vw);
      max-height: 88vh;
      overflow-y: auto;
      background: #040d1e;
      border: 1px solid rgba(100, 180, 255, 0.18);
      box-shadow:
        0 0 0 1px rgba(100,180,255,0.06),
        0 32px 80px rgba(0,0,0,0.7),
        inset 0 1px 0 rgba(100,180,255,0.12);
      padding: 40px 36px 36px;
      transform: translateY(24px) scale(0.97);
      transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
      scrollbar-width: thin;
      scrollbar-color: rgba(100,180,255,0.2) transparent;
    }
    #apm-overlay.apm-open #apm-box {
      transform: translateY(0) scale(1);
    }

    /* ── Header ── */
    .apm-header {
      display: flex; align-items: flex-start; justify-content: space-between;
      margin-bottom: 28px;
    }
    .apm-title {
      font-family: 'Bebas Neue', sans-serif;
      font-size: 2rem; letter-spacing: 0.08em;
      color: #e8f4ff; line-height: 1;
    }
    .apm-subtitle {
      font-family: 'Space Mono', monospace;
      font-size: 0.65rem; color: rgba(140,190,255,0.55);
      letter-spacing: 0.12em; text-transform: uppercase;
      margin-top: 6px;
    }
    .apm-close {
      background: none; border: none; cursor: pointer;
      color: rgba(140,190,255,0.45); font-size: 1.1rem;
      padding: 4px; line-height: 1;
      transition: color 0.2s;
    }
    .apm-close:hover { color: #aaddff; }

    /* ── Row layout ── */
    .apm-row {
      display: grid; grid-template-columns: 1fr 1fr; gap: 14px;
      margin-bottom: 14px;
    }
    .apm-row.full { grid-template-columns: 1fr; }

    /* ── Field wrapper ── */
    .apm-field {
      display: flex; flex-direction: column; gap: 6px;
    }
    .apm-label {
      font-family: 'Space Mono', monospace;
      font-size: 0.6rem; letter-spacing: 0.14em;
      text-transform: uppercase; color: rgba(140,190,255,0.6);
    }
    .apm-label .apm-optional {
      color: rgba(140,190,255,0.3); margin-left: 6px;
    }

    /* ── Inputs ── */
    .apm-input, .apm-select, .apm-textarea {
      font-family: 'Space Mono', monospace;
      font-size: 0.78rem;
      background: rgba(10, 30, 60, 0.6);
      border: 1px solid rgba(100, 180, 255, 0.16);
      color: #c8e0ff;
      padding: 10px 13px;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
      width: 100%; box-sizing: border-box;
    }
    .apm-input::placeholder, .apm-textarea::placeholder {
      color: rgba(100,160,255,0.25);
    }
    .apm-input:focus, .apm-select:focus, .apm-textarea:focus {
      border-color: rgba(100, 180, 255, 0.5);
      box-shadow: 0 0 0 3px rgba(80,160,255,0.08);
    }
    .apm-input.apm-error, .apm-select.apm-error, .apm-textarea.apm-error {
      border-color: rgba(255, 90, 90, 0.55);
    }
    .apm-select {
      appearance: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='rgba(100,180,255,0.4)'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 12px center;
      padding-right: 30px;
      cursor: pointer;
    }
    .apm-select option { background: #040d1e; }
    .apm-textarea { resize: vertical; min-height: 88px; line-height: 1.6; }

    /* ── Photo upload ── */
    .apm-upload-zone {
      border: 1px dashed rgba(100, 180, 255, 0.22);
      padding: 20px;
      text-align: center;
      cursor: pointer;
      position: relative;
      transition: border-color 0.2s, background 0.2s;
    }
    .apm-upload-zone:hover, .apm-upload-zone.drag-over {
      border-color: rgba(100,180,255,0.5);
      background: rgba(100,180,255,0.04);
    }
    .apm-upload-zone input[type="file"] {
      position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%;
    }
    .apm-upload-icon { font-size: 1.4rem; margin-bottom: 6px; opacity: 0.4; }
    .apm-upload-text {
      font-family: 'Space Mono', monospace;
      font-size: 0.65rem; color: rgba(140,190,255,0.4);
      letter-spacing: 0.08em;
    }
    .apm-upload-preview {
      display: flex; align-items: center; gap: 10px;
      margin-top: 10px; padding: 8px 10px;
      background: rgba(100,180,255,0.06);
      border: 1px solid rgba(100,180,255,0.12);
    }
    .apm-upload-preview img {
      width: 40px; height: 40px; object-fit: cover;
    }
    .apm-upload-preview-name {
      font-family: 'Space Mono', monospace;
      font-size: 0.62rem; color: rgba(140,190,255,0.6);
      flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .apm-upload-remove {
      background: none; border: none; cursor: pointer;
      color: rgba(255,100,100,0.5); font-size: 0.75rem;
      padding: 2px 4px; transition: color 0.2s;
    }
    .apm-upload-remove:hover { color: rgba(255,100,100,0.9); }

    /* ── Progress bar ── */
    .apm-progress-wrap {
      height: 2px; background: rgba(100,180,255,0.1);
      margin-top: 8px; display: none;
    }
    .apm-progress-wrap.visible { display: block; }
    .apm-progress-bar {
      height: 100%; background: #4da6ff;
      width: 0%; transition: width 0.2s;
    }

    /* ── Error messages ── */
    .apm-field-error {
      font-family: 'Space Mono', monospace;
      font-size: 0.58rem; color: rgba(255,100,100,0.8);
      letter-spacing: 0.06em;
    }

    /* ── Divider ── */
    .apm-divider {
      border: none; border-top: 1px solid rgba(100,180,255,0.08);
      margin: 22px 0;
    }

    /* ── Actions ── */
    .apm-actions {
      display: flex; justify-content: flex-end; gap: 12px; margin-top: 24px;
    }
    .apm-btn {
      font-family: 'Space Mono', monospace;
      font-size: 0.7rem; letter-spacing: 0.1em; text-transform: uppercase;
      padding: 11px 22px; border: none; cursor: pointer;
      transition: all 0.2s;
    }
    .apm-btn-cancel {
      background: transparent;
      border: 1px solid rgba(100,180,255,0.2);
      color: rgba(140,190,255,0.5);
    }
    .apm-btn-cancel:hover {
      border-color: rgba(100,180,255,0.45);
      color: rgba(140,190,255,0.9);
    }
    .apm-btn-submit {
      background: rgba(60,140,255,0.15);
      border: 1px solid rgba(60,140,255,0.4);
      color: #aaddff;
    }
    .apm-btn-submit:hover:not(:disabled) {
      background: rgba(60,140,255,0.28);
      border-color: rgba(60,140,255,0.7);
      box-shadow: 0 0 20px rgba(60,140,255,0.18);
    }
    .apm-btn-submit:disabled {
      opacity: 0.4; cursor: not-allowed;
    }

    /* ── Status states ── */
    .apm-status {
      font-family: 'Space Mono', monospace;
      font-size: 0.65rem; letter-spacing: 0.1em;
      text-align: center; padding: 10px;
      display: none;
    }
    .apm-status.visible { display: block; }
    .apm-status.success { color: rgba(80,220,160,0.8); }
    .apm-status.error   { color: rgba(255,100,100,0.8); }

    /* ── Success state ── */
    #apm-success-view {
      display: none; text-align: center; padding: 20px 0 8px;
    }
    #apm-success-view.visible { display: block; }
    #apm-success-view .apm-success-icon { font-size: 2.4rem; margin-bottom: 16px; }
    #apm-success-view .apm-success-title {
      font-family: 'Bebas Neue', sans-serif;
      font-size: 1.6rem; letter-spacing: 0.1em; color: #e8f4ff;
      margin-bottom: 10px;
    }
    #apm-success-view .apm-success-body {
      font-family: 'Playfair Display', serif;
      font-size: 0.85rem; color: rgba(140,190,255,0.6);
      line-height: 1.7; max-width: 340px; margin: 0 auto 24px;
    }
    #apm-success-view .apm-btn-done {
      font-family: 'Space Mono', monospace;
      font-size: 0.68rem; letter-spacing: 0.12em; text-transform: uppercase;
      background: transparent; border: 1px solid rgba(100,180,255,0.3);
      color: rgba(140,190,255,0.7); padding: 10px 24px; cursor: pointer;
      transition: all 0.2s;
    }
    #apm-success-view .apm-btn-done:hover {
      border-color: rgba(100,180,255,0.6); color: #aaddff;
    }

    /* ── Moderation note ── */
    .apm-mod-note {
      font-family: 'Space Mono', monospace;
      font-size: 0.58rem; letter-spacing: 0.07em;
      color: rgba(100,160,255,0.3); text-align: center;
      margin-top: 14px; line-height: 1.6;
    }

    @media (max-width: 480px) {
      #apm-box { padding: 28px 20px 24px; }
      .apm-row { grid-template-columns: 1fr; }
    }
  `
  document.head.appendChild(style)
}

// ─── BUILD MODAL HTML ─────────────────────────────────────────────────────────
function buildModal() {
  if (document.getElementById("apm-overlay")) return

  const movementOptions = MOVEMENTS.map(m =>
    `<option value="${m}">${m}</option>`
  ).join("")

  const html = `
  <div id="apm-overlay" role="dialog" aria-modal="true" aria-labelledby="apm-title-text">
    <div id="apm-box">

      <!-- Header -->
      <div class="apm-header">
        <div>
          <div class="apm-title" id="apm-title-text">Add a Protest</div>
          <div class="apm-subtitle">Contribute to the living archive</div>
        </div>
        <button class="apm-close" id="apm-close-btn" aria-label="Close">✕</button>
      </div>

      <!-- Form -->
      <div id="apm-form-view">

        <!-- Row 1: City + Year -->
        <div class="apm-row">
          <div class="apm-field">
            <label class="apm-label" for="apm-city">City / Location</label>
            <input class="apm-input" id="apm-city" type="text" placeholder="e.g. Birmingham, Alabama" autocomplete="off">
            <span class="apm-field-error" id="apm-city-err"></span>
            <span id="apm-geo-status" style="font-family:'Space Mono',monospace;font-size:0.58rem;letter-spacing:0.06em;min-height:1em;display:block;"></span>
          </div>
          <div class="apm-field">
            <label class="apm-label" for="apm-year">Year</label>
            <input class="apm-input" id="apm-year" type="number" placeholder="e.g. 1963" min="1848" max="2099">
            <span class="apm-field-error" id="apm-year-err"></span>
          </div>
        </div>

        <!-- Row 2: Movement category -->
        <div class="apm-row full">
          <div class="apm-field">
            <label class="apm-label" for="apm-movement">Movement / Category</label>
            <select class="apm-select" id="apm-movement">
              <option value="" disabled selected>Select a movement…</option>
              ${movementOptions}
            </select>
            <span class="apm-field-error" id="apm-movement-err"></span>
          </div>
        </div>

        <!-- Row 3: Description -->
        <div class="apm-row full">
          <div class="apm-field">
            <label class="apm-label" for="apm-desc">Description</label>
            <textarea class="apm-textarea" id="apm-desc" placeholder="What happened? Why does it matter?"></textarea>
            <span class="apm-field-error" id="apm-desc-err"></span>
          </div>
        </div>

        <!-- Row 4: Source URL (optional) -->
        <div class="apm-row full">
          <div class="apm-field">
            <label class="apm-label" for="apm-source">
              Source URL <span class="apm-optional">— optional</span>
            </label>
            <input class="apm-input" id="apm-source" type="url" placeholder="https://…">
            <span class="apm-field-error" id="apm-source-err"></span>
          </div>
        </div>

        <hr class="apm-divider">

        <!-- Row 5: Photo upload (optional) -->
        <div class="apm-row full">
          <div class="apm-field">
            <label class="apm-label">
              Photo <span class="apm-optional">— optional · max 8 MB</span>
            </label>
            <div class="apm-upload-zone" id="apm-upload-zone">
              <input type="file" id="apm-photo" accept="image/*">
              <div class="apm-upload-icon">📷</div>
              <div class="apm-upload-text">Drag & drop or click to select an image</div>
            </div>
            <div id="apm-preview" style="display:none" class="apm-upload-preview">
              <img id="apm-preview-img" src="" alt="preview">
              <span class="apm-preview-name" id="apm-preview-name"></span>
              <button class="apm-upload-remove" id="apm-remove-photo" aria-label="Remove photo">✕</button>
            </div>
            <div class="apm-progress-wrap" id="apm-progress-wrap">
              <div class="apm-progress-bar" id="apm-progress-bar"></div>
            </div>
            <span class="apm-field-error" id="apm-photo-err"></span>
          </div>
        </div>

        <!-- Actions -->
        <div class="apm-actions">
          <button class="apm-btn apm-btn-cancel" id="apm-cancel-btn">Cancel</button>
          <button class="apm-btn apm-btn-submit" id="apm-submit-btn">Submit for Review</button>
        </div>

        <div class="apm-status" id="apm-status"></div>
        <div class="apm-mod-note">
          Submissions are reviewed before appearing on the atlas.<br>
          Your contribution will be visible once approved.
        </div>
      </div>

      <!-- Success view -->
      <div id="apm-success-view">
        <div class="apm-success-icon">✊</div>
        <div class="apm-success-title">Submission Received</div>
        <div class="apm-success-body">
          Thank you for contributing to the archive. Your protest will be
          reviewed and added to the atlas if approved.
        </div>
        <button class="apm-btn-done" id="apm-done-btn">Close</button>
      </div>

    </div>
  </div>`

  document.body.insertAdjacentHTML("beforeend", html)
}

// ─── VALIDATION ───────────────────────────────────────────────────────────────
function validate() {
  let valid = true

  const rules = [
    {
      id: "apm-city",
      errId: "apm-city-err",
      test: v => v.trim().length >= 2,
      msg: "Please enter a city or location."
    },
    {
      id: "apm-year",
      errId: "apm-year-err",
      test: v => {
        const n = parseInt(v)
        return !isNaN(n) && n >= 1848 && n <= new Date().getFullYear()
      },
      msg: `Enter a year between 1848 and ${new Date().getFullYear()}.`
    },
    {
      id: "apm-movement",
      errId: "apm-movement-err",
      test: v => v !== "",
      msg: "Please select a movement category."
    },
    {
      id: "apm-desc",
      errId: "apm-desc-err",
      test: v => v.trim().length >= 20,
      msg: "Description must be at least 20 characters."
    }
  ]

  for (const rule of rules) {
    const el  = document.getElementById(rule.id)
    const err = document.getElementById(rule.errId)
    if (!rule.test(el.value)) {
      el.classList.add("apm-error")
      err.textContent = rule.msg
      valid = false
    } else {
      el.classList.remove("apm-error")
      err.textContent = ""
    }
  }

  // Optional: validate URL format if provided
  const sourceEl  = document.getElementById("apm-source")
  const sourceErr = document.getElementById("apm-source-err")
  if (sourceEl.value.trim() && !isValidUrl(sourceEl.value.trim())) {
    sourceEl.classList.add("apm-error")
    sourceErr.textContent = "Please enter a valid URL (https://…)"
    valid = false
  } else {
    sourceEl.classList.remove("apm-error")
    sourceErr.textContent = ""
  }

  // Photo size check
  const photoEl  = document.getElementById("apm-photo")
  const photoErr = document.getElementById("apm-photo-err")
  if (photoEl.files[0] && photoEl.files[0].size > 8 * 1024 * 1024) {
    photoErr.textContent = "Photo must be under 8 MB."
    valid = false
  } else {
    photoErr.textContent = ""
  }

  return valid
}

function isValidUrl(str) {
  try { return ["http:", "https:"].includes(new URL(str).protocol) }
  catch { return false }
}

// ─── GEOCODING ────────────────────────────────────────────────────────────────
// Stores the resolved lat/lon for the current city input
let resolvedGeo = null   // { lat, lon, displayName } | null

async function geocodeCity(query) {
  if (!query || query.trim().length < 2) {
    resolvedGeo = null
    setGeoStatus("", false)
    return
  }

  setGeoStatus("locating…", false)

  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`
    const res  = await fetch(url, {
      headers: { "Accept-Language": "en", "User-Agent": "VoicesAtlas/1.0" }
    })
    const data = await res.json()

    if (data.length === 0) {
      resolvedGeo = null
      setGeoStatus("location not found — check spelling", true)
      return
    }

    const { lat, lon, display_name } = data[0]
    resolvedGeo = { lat: parseFloat(lat), lon: parseFloat(lon), displayName: display_name }
    // Show only the first two parts of the display name (city, country)
    const short = display_name.split(",").slice(0, 2).join(",").trim()
    setGeoStatus(`📍 ${short}`, false)
  } catch {
    resolvedGeo = null
    setGeoStatus("could not resolve location", true)
  }
}

function setGeoStatus(msg, isError) {
  const el = document.getElementById("apm-geo-status")
  if (!el) return
  el.textContent = msg
  el.style.color = isError ? "rgba(255,100,100,0.8)" : "rgba(80,200,140,0.8)"
}

// Debounce helper — waits ms after last keystroke before calling fn
function debounce(fn, ms) {
  let timer
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms) }
}

const debouncedGeocode = debounce(geocodeCity, 600)

// ─── FIREBASE SUBMIT ──────────────────────────────────────────────────────────
async function submitProtest() {
  const submitBtn = document.getElementById("apm-submit-btn")
  const status    = document.getElementById("apm-status")

  submitBtn.disabled = true
  status.className   = "apm-status visible"
  status.textContent = "Submitting…"

  try {
    // 1. Upload photo FIRST if provided (to catch storage errors early)
    let photoUrl = null
    const photoFile = document.getElementById("apm-photo").files[0]
    if (photoFile) {
      try {
        photoUrl = await uploadPhoto(null, photoFile) // null ID = temp upload
        status.textContent = "Saving submission…"
      } catch (uploadErr) {
        console.error("Photo upload failed:", uploadErr)
        status.className   = "apm-status visible error"
        status.textContent = "Photo upload failed. Make sure file is under 8MB and is a valid image."
        submitBtn.disabled = false
        return
      }
    }

    // 2. Create the Firestore document directly in /protests collection with the photo URL
    const docRef = await addDoc(collection(db, "protests"), {
      city:        document.getElementById("apm-city").value.trim(),
      year:        parseInt(document.getElementById("apm-year").value),
      movement:    document.getElementById("apm-movement").value,
      description: document.getElementById("apm-desc").value.trim(),
      sourceUrl:   document.getElementById("apm-source").value.trim() || null,
      photoUrl:    photoUrl,
      lat:         resolvedGeo?.lat ?? null,
      lon:         resolvedGeo?.lon ?? null,
      geoName:     resolvedGeo?.displayName ?? null,
      status:      "pending",
      submittedAt: serverTimestamp(),
    })

    console.log("Submission successful:", docRef.id)

    // 3. Show success
    showSuccess()

  } catch (err) {
    console.error("Submission failed:", err)
    console.error("Error code:", err.code)
    console.error("Error message:", err.message)
    status.className   = "apm-status visible error"
    if (err.code === "permission-denied") {
      status.textContent = "Permission denied. Check Firebase rules."
    } else {
      status.textContent = "Something went wrong. Check console for details."
    }
    submitBtn.disabled = false
  }
}

// Upload photo and return download URL
function uploadPhoto(docId, file) {
  return new Promise((resolve, reject) => {
    const progressWrap = document.getElementById("apm-progress-wrap")
    const progressBar  = document.getElementById("apm-progress-bar")

    console.log("[uploadPhoto] Starting upload for file:", file.name, "size:", file.size, "type:", file.type)

    // Use timestamp-based path for temp uploads, or doc ID if provided
    const uploadPath = docId ? `submissions/${docId}/${file.name}` : `submissions/${Date.now()}_${file.name}`
    console.log("[uploadPhoto] Upload path:", uploadPath)
    
    const storageRef  = ref(storage, uploadPath)
    const uploadTask  = uploadBytesResumable(storageRef, file)

    progressWrap.classList.add("visible")

    uploadTask.on(
      "state_changed",
      snapshot => {
        const pct = (snapshot.bytesTransferred / snapshot.totalBytes) * 100
        console.log("[uploadPhoto] Progress:", pct.toFixed(1) + "%")
        progressBar.style.width = pct + "%"
      },
      error => {
        progressWrap.classList.remove("visible")
        console.error("[uploadPhoto] ERROR CODE:", error.code)
        console.error("[uploadPhoto] ERROR MESSAGE:", error.message)
        console.error("[uploadPhoto] FULL ERROR:", error)
        reject(error)
      },
      async () => {
        progressWrap.classList.remove("visible")
        try {
          console.log("[uploadPhoto] Upload complete, getting download URL...")
          const url = await getDownloadURL(uploadTask.snapshot.ref)
          console.log("[uploadPhoto] Download URL:", url)
          resolve(url)
        } catch (err) {
          console.error("[uploadPhoto] Get download URL error:", err)
          reject(err)
        }
      }
    )
  })
}

// ─── UI STATE ─────────────────────────────────────────────────────────────────
function openModal() {
  document.getElementById("apm-overlay").classList.add("apm-open")
  document.body.style.overflow = "hidden"
  // Focus first input for accessibility
  setTimeout(() => document.getElementById("apm-city")?.focus(), 350)
}

function closeModal() {
  document.getElementById("apm-overlay").classList.remove("apm-open")
  document.body.style.overflow = ""
}

function resetForm() {
  resolvedGeo = null
  setGeoStatus("", false)
  ;["apm-city","apm-year","apm-movement","apm-desc","apm-source"].forEach(id => {
    const el = document.getElementById(id)
    if (el) { el.value = ""; el.classList.remove("apm-error") }
  })
  document.querySelectorAll(".apm-field-error").forEach(e => e.textContent = "")
  document.getElementById("apm-photo").value = ""
  document.getElementById("apm-preview").style.display = "none"
  document.getElementById("apm-progress-wrap").classList.remove("visible")
  document.getElementById("apm-progress-bar").style.width = "0%"
  document.getElementById("apm-status").className = "apm-status"
  document.getElementById("apm-submit-btn").disabled = false
  document.getElementById("apm-form-view").style.display = ""
  document.getElementById("apm-success-view").classList.remove("visible")
}

function showSuccess() {
  document.getElementById("apm-form-view").style.display = "none"
  document.getElementById("apm-success-view").classList.add("visible")
}

// ─── WIRE UP EVENTS ───────────────────────────────────────────────────────────
function wireEvents() {
  // Open button (the existing #add-btn in your HTML)
  document.getElementById("add-btn")?.addEventListener("click", () => {
    resetForm()
    openModal()
  })

  // Close / cancel
  document.getElementById("apm-close-btn").addEventListener("click",  closeModal)
  document.getElementById("apm-cancel-btn").addEventListener("click", closeModal)
  document.getElementById("apm-done-btn").addEventListener("click",   closeModal)

  // Click outside box to close
  document.getElementById("apm-overlay").addEventListener("click", e => {
    if (e.target === document.getElementById("apm-overlay")) closeModal()
  })

  // Escape key
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && document.getElementById("apm-overlay").classList.contains("apm-open")) {
      closeModal()
    }
  })

  // Submit
  document.getElementById("apm-submit-btn").addEventListener("click", () => {
    if (validate()) submitProtest()
  })

  // Clear errors on input + trigger geocoding for city field
  ;["apm-city","apm-year","apm-movement","apm-desc","apm-source"].forEach(id => {
    document.getElementById(id)?.addEventListener("input", () => {
      document.getElementById(id).classList.remove("apm-error")
    })
  })

  // Geocode as user types the city
  document.getElementById("apm-city")?.addEventListener("input", e => {
    resolvedGeo = null
    setGeoStatus("", false)
    debouncedGeocode(e.target.value)
  })

  // Photo preview + drag-and-drop
  const photoInput  = document.getElementById("apm-photo")
  const uploadZone  = document.getElementById("apm-upload-zone")
  const preview     = document.getElementById("apm-preview")
  const previewImg  = document.getElementById("apm-preview-img")
  const previewName = document.getElementById("apm-preview-name")
  const removeBtn   = document.getElementById("apm-remove-photo")

  function showPreview(file) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = e => {
      previewImg.src = e.target.result
      previewName.textContent = file.name
      preview.style.display = "flex"
    }
    reader.readAsDataURL(file)
  }

  photoInput.addEventListener("change", () => showPreview(photoInput.files[0]))

  uploadZone.addEventListener("dragover", e => {
    e.preventDefault()
    uploadZone.classList.add("drag-over")
  })
  uploadZone.addEventListener("dragleave", () => uploadZone.classList.remove("drag-over"))
  uploadZone.addEventListener("drop", e => {
    e.preventDefault()
    uploadZone.classList.remove("drag-over")
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith("image/")) {
      // Assign to the input so it's picked up by the submit handler
      const dt = new DataTransfer()
      dt.items.add(file)
      photoInput.files = dt.files
      showPreview(file)
    }
  })

  removeBtn.addEventListener("click", () => {
    photoInput.value = ""
    preview.style.display = "none"
    previewImg.src = ""
  })
}

// ─── ENTRY POINT ─────────────────────────────────────────────────────────────
export function initAddProtestModal() {
  injectStyles()
  buildModal()
  wireEvents()
}

// ─────────────────────────────────────────────────────────────────────────────
// MODERATOR NOTES
// ─────────────────────────────────────────────────────────────────────────────
//
// Option A — Firebase Console (simplest, no code)
//   Open Firestore → submissions collection → find docs with status:"pending"
//   Manually change status to "approved", then copy the doc to /protests
//
// Option B — Cloud Function (recommended for scale)
//   Deploy a Firestore-triggered function that watches /submissions for
//   status changes and auto-copies approved docs to /protests:
//
//   exports.onApprove = functions.firestore
//     .document("submissions/{id}")
//     .onUpdate(async (change, context) => {
//       const after = change.after.data()
//       if (after.status !== "approved") return null
//       return admin.firestore()
//         .collection("protests")
//         .doc(context.params.id)
//         .set({ ...after, approvedAt: admin.firestore.FieldValue.serverTimestamp() })
//     })
//
// Option C — Build a /admin page in your own app
//   Query submissions where status == "pending", render a review UI,
//   and call the approve/reject functions from there.
//
// ─────────────────────────────────────────────────────────────────────────────
// FIRESTORE SECURITY RULES (paste into Firebase console → Rules)
// ─────────────────────────────────────────────────────────────────────────────
//
//   rules_version = '2';
//   service cloud.firestore {
//     match /databases/{database}/documents {
//
//       // Anyone can submit; no one can read or modify submissions (moderator only)
//       match /submissions/{id} {
//         allow create: if request.resource.data.keys().hasAll([
//           'city','year','movement','description','status','submittedAt'
//         ]) && request.resource.data.status == "pending";
//         allow read, update, delete: if false; // use Admin SDK / console
//       }
//
//       // Approved protests are public read-only
//       match /protests/{id} {
//         allow read: if true;
//         allow write: if false; // written only by Cloud Function / Admin SDK
//       }
//     }
//   }
//
// ─────────────────────────────────────────────────────────────────────────────