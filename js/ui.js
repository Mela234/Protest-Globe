// ═══════════════════════════════════════════════
// UI MANAGEMENT - Modals, Panels, Navigation
// ═══════════════════════════════════════════════

// ── INTRO / STARTUP ──
function startGlobe() {
  document.getElementById('intro').classList.add('out');
  setTimeout(initGlobe, 400);
}

// ── CITY PANEL ──
let activeCityId = null;

function openCity(id) {
  const loc = allLocations().find(l => l.id === id);
  if (!loc) return;
  activeCityId = id;
  spinning = false;

  // Animate globe to show city
  const phi = loc.lat * Math.PI/180;
  const lambda = loc.lng * Math.PI/180;
  targetRotY = -lambda;
  targetRotX = -phi * 0.8;
  targetZoom = 1.4;

  document.getElementById('cp-era').textContent = loc.era + ' · ' + loc.movement;
  document.getElementById('cp-city').textContent = loc.city;
  document.getElementById('cp-country').textContent = loc.country;

  const grid = document.getElementById('cp-posters-grid');
  grid.innerHTML = '';
  loc.posters.forEach((poster, i) => {
    const card = document.createElement('div');
    card.className = 'cp-poster-card';
    card.innerHTML = `
      <div class="cp-poster-thumb">${poster.svgKey === '__user__' && poster.imgData
        ? `<div class="user-poster-frame"><img class="user-poster-img" src="${poster.imgData}"/><div class="user-poster-caption">${poster.title}</div></div>`
        : getPosterSVG(poster.svgKey || 'user', 'thumb')
      }</div>
      <div class="cp-poster-info">
        <div class="cp-poster-year">${poster.year}</div>
        <div class="cp-poster-title">${poster.title}</div>
      </div>`;
    card.addEventListener('click', () => openLightbox(loc, poster));
    grid.appendChild(card);
  });

  document.getElementById('cp-add-here-btn').onclick = () => openAddModal(id);
  document.getElementById('city-panel').classList.add('open');

  // Update rail
  document.querySelectorAll('.rail-era').forEach(el => el.classList.remove('active'));
  const dot = document.querySelector(`.rail-era[data-era="${loc.era}"]`);
  if (dot) dot.classList.add('active');
}

function closePanel() {
  document.getElementById('city-panel').classList.remove('open');
  targetZoom = 1;
  spinning = true;
  activeCityId = null;
}

// ── LIGHTBOX ──
function openLightbox(loc, poster) {
  const lbp = document.getElementById('lb-poster');
  if (poster.svgKey === '__user__' && poster.imgData) {
    lbp.innerHTML = `<div class="user-poster-frame" style="width:100%;height:100%;"><img class="user-poster-img" src="${poster.imgData}" style="max-height:100%;object-fit:contain;"/></div>`;
  } else {
    lbp.innerHTML = getPosterSVG(poster.svgKey || 'user', 'full');
  }
  lbp.style.background = 'transparent';
  document.getElementById('lb-era').textContent = loc.era + ' · ' + loc.movement;
  document.getElementById('lb-title').textContent = poster.title;
  document.getElementById('lb-meta').textContent = poster.year + ' · ' + loc.city + ', ' + loc.country;
  document.getElementById('lb-desc').textContent = poster.desc;
  document.getElementById('lightbox').classList.add('open');
}

function closeLightbox() { 
  document.getElementById('lightbox').classList.remove('open'); 
}

// ── ADD MODAL ──
let addTargetCity = null;
let previewDataURL = null;

function openAddModal(cityId) {
  addTargetCity = cityId;
  const loc = cityId ? allLocations().find(l=>l.id===cityId) : null;
  if (loc) document.getElementById('am-city').value = loc.city + ', ' + loc.country;
  else document.getElementById('am-city').value = '';
  document.getElementById('am-year').value = '';
  document.getElementById('am-movement').value = '';
  document.getElementById('am-poster-title').value = '';
  document.getElementById('am-desc').value = '';
  document.getElementById('preview-img').style.display = 'none';
  previewDataURL = null;
  document.getElementById('add-modal').classList.add('open');
}

function closeAddModal() { 
  document.getElementById('add-modal').classList.remove('open'); 
}

function previewFile(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    previewDataURL = ev.target.result;
    const img = document.getElementById('preview-img');
    img.src = previewDataURL;
    img.style.display = 'block';
  };
  reader.readAsDataURL(file);
}

function submitProtest() {
  const city = document.getElementById('am-city').value.trim();
  const year = document.getElementById('am-year').value.trim();
  const movement = document.getElementById('am-movement').value.trim();
  const posterTitle = document.getElementById('am-poster-title').value.trim() || movement;
  const desc = document.getElementById('am-desc').value.trim() || 'User-contributed protest art.';
  
  if (!city || !year || !movement) { 
    alert('Please fill in City, Year, and Movement.'); 
    return; 
  }

  // Geocode-ish: pick approx coords from city name or default
  const coords = geoGuess(city);

  const poster = { 
    title: posterTitle, 
    year, 
    desc, 
    svgKey: '__user__', 
    imgData: previewDataURL 
  };
  const newId = 'user-' + Date.now();

  if (addTargetCity) {
    // Add poster to existing city
    const loc = allLocations().find(l=>l.id===addTargetCity);
    if (loc) { 
      loc.posters.push(poster); 
      saveUserLocations(); 
      closeAddModal(); 
      openCity(addTargetCity); 
      return; 
    }
  }

  // New location
  const newLoc = {
    id: newId, 
    city, 
    country: '', 
    lat: coords.lat, 
    lng: coords.lng,
    era: year, 
    movement, 
    posters: [poster], 
    isUser: true
  };
  userLocations.push(newLoc);
  saveUserLocations();
  updatePinCount();
  closeAddModal();
  openCity(newId);
}

// ── KEYBOARD & ESCAPE ──
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { 
    closeLightbox(); 
    closePanel(); 
    closeAddModal(); 
  }
});

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('lightbox').addEventListener('click', e => {
    if (e.target === document.getElementById('lightbox')) closeLightbox();
  });
  
  document.getElementById('add-modal').addEventListener('click', e => {
    if (e.target === document.getElementById('add-modal')) closeAddModal();
  });
});
