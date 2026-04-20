// ═══════════════════════════════════════════════
// STORAGE & DATA MANAGEMENT
// ═══════════════════════════════════════════════
let LOCATIONS = [];
let userLocations = [];

// Load data from JSON
async function loadData() {
  try {
    const response = await fetch('./data/protests.json');
    const data = await response.json();
    LOCATIONS = data.locations;
    loadUserLocations();
  } catch(e) {
    console.error('Failed to load data:', e);
    LOCATIONS = [];
  }
}

// Load user-contributed protests from localStorage
function loadUserLocations() {
  try {
    const stored = localStorage.getItem('voices_user_locations');
    if (stored) userLocations = JSON.parse(stored);
  } catch(e) { 
    userLocations = []; 
  }
}

function saveUserLocations() {
  try { 
    localStorage.setItem('voices_user_locations', JSON.stringify(userLocations)); 
  } catch(e) {}
}

function allLocations() {
  return [...LOCATIONS, ...userLocations];
}

function updatePinCount() {
  document.getElementById('pin-total').textContent = allLocations().length;
}

// Geocoding helper - matches city names to coordinates
function geoGuess(cityStr) {
  const known = {
    'paris':{ lat:48.86, lng:2.35 },'london':{ lat:51.51, lng:-0.12 },
    'new york':{ lat:40.71, lng:-74.0 },'berlin':{ lat:52.52, lng:13.4 },
    'beijing':{ lat:39.91, lng:116.39 },'tokyo':{ lat:35.68, lng:139.69 },
    'cairo':{ lat:30.04, lng:31.24 },'johannesburg':{ lat:-26.2, lng:28.04 },
    'moscow':{ lat:55.75, lng:37.62 },'seoul':{ lat:37.57, lng:126.98 },
    'mumbai':{ lat:19.07, lng:72.88 },'sydney':{ lat:-33.87, lng:151.21 },
    'mexico city':{ lat:19.43, lng:-99.13 },'buenos aires':{ lat:-34.6, lng:-58.38 },
    'delhi':{ lat:28.61, lng:77.21 },'hong kong':{ lat:22.32, lng:114.17 },
    'istanbul':{ lat:41.01, lng:28.95 },'tehran':{ lat:35.69, lng:51.39 },
    'lagos':{ lat:6.52, lng:3.38 },'nairobi':{ lat:-1.29, lng:36.82 },
    'washington':{ lat:38.9, lng:-77.04 },'chicago':{ lat:41.88, lng:-87.63 },
    'los angeles':{ lat:34.05, lng:-118.24 },'san francisco':{ lat:37.77, lng:-122.42 },
    'kyiv':{ lat:50.45, lng:30.52 },'warsaw':{ lat:52.23, lng:21.01 },
    'athens':{ lat:37.98, lng:23.72 },'santiago':{ lat:-33.45, lng:-70.67 },
    'stockholm':{ lat:59.33, lng:18.07 },'madrid':{ lat:40.42, lng:-3.7 },
  };
  const key = cityStr.toLowerCase().split(',')[0].trim();
  for (const k in known) { 
    if (key.includes(k)) return known[k]; 
  }
  return { lat: (Math.random()-0.5)*120, lng: (Math.random()-0.5)*300 };
}
