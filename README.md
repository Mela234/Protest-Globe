# VOICES — Protest Atlas

A living, interactive 3D globe showcasing historical and contemporary protest movements from 1848 to the present. Users can explore iconic protest posters from global liberation movements and contribute their own.

## Project Structure

```
protestGallery/
├── index.html              # Main entry point
├── css/
│   └── main.css           # All styling (color scheme, layout, components)
├── js/
│   ├── storage.js         # Data loading, localStorage management
│   ├── posters.js         # SVG poster generator
│   ├── globe.js           # 3D globe rendering & interaction
│   └── ui.js              # UI components (panels, modals, navigation)
├── data/
│   └── protests.json      # Protest locations and poster data
├── images/                # (Placeholder for user-uploaded images)
├── protest-globe.html     # Original monolithic file (legacy)
└── README.md              # This file
```

## Features

### Interactive 3D Globe
- Drag to rotate the globe
- Scroll to zoom in/out
- Click location pins to explore protests from that city
- Timeline rail on the left to filter by era

### Browse Protests
- **16+ historical locations** from the European Revolutions (1848) through 2020
- **Generative poster art** with unique SVG designs for each movement
- **Detailed descriptions** of each protest's significance
- **Lightbox viewer** for full-screen poster exploration

### Contribute
- **Add new protests** using the "+ Add Protest" button
- Upload custom poster images
- Data persists in browser localStorage
- Locations are auto-geocoded based on city names

### Design
- Dark retro aesthetic with period typography
- Red/gold/cyan color scheme
- Responsive layout (works on desktop and tablets)
- Fullscreen canvas rendering

## File Descriptions

### `index.html`
Clean HTML structure that imports all external files. Contains:
- Intro/landing screen
- Globe canvas container
- UI panels (city info, lightbox, add modal)
- Navigation rail

### `css/main.css`
All styling including:
- CSS variables for colors
- Layout & positioning
- Component styles (buttons, cards, modals)
- Responsive media queries

### `data/protests.json`
Central data source with:
- **locations**: Array of protest locations with coordinates, era, movement, posters
- **timelines**: Era labels for the timeline rail

**Location object structure:**
```json
{
  "id": "unique-id",
  "city": "City Name",
  "country": "Country",
  "lat": 0.0,
  "lng": 0.0,
  "era": "1968",
  "movement": "Description",
  "posters": [
    {
      "title": "Poster Title",
      "year": "1968",
      "desc": "Description",
      "svgKey": "poster-design-key"
    }
  ]
}
```

### `js/storage.js`
Data management utilities:
- `loadData()` - Fetch protests.json
- `loadUserLocations()` - Load from localStorage
- `saveUserLocations()` - Persist user contributions
- `allLocations()` - Merge historical + user data
- `geoGuess(cityStr)` - Convert city names to coordinates
- `updatePinCount()` - Update location count in header

### `js/posters.js`
SVG poster generator:
- `getPosterSVG(key, size)` - Generate poster graphics
- 24+ poster designs (one per major movement)
- Supports both thumbnail (150x200) and full (240x320) sizes

### `js/globe.js`
3D globe rendering engine:
- `initGlobe()` - Setup canvas and event listeners
- `drawGlobe()` - Main render loop
- `project(lat, lng)` - 3D sphere projection
- `updatePins()` - Position location markers
- Input handlers for drag, zoom, touch
- Era filtering via `focusEra()`

### `js/ui.js`
User interface management:
- `openCity(id)` - Display location details & posters
- `closePanel()` - Hide city panel
- `openLightbox(loc, poster)` - Full-screen poster view
- `openAddModal(cityId)` - Contribution form
- `submitProtest()` - Process user submissions
- Keyboard shortcuts (ESC to close modals)

## Adding New Protests

### Via UI (Recommended)
1. Click **"+ Add Protest"** button in header
2. Fill in city, year, movement, and optional description
3. Upload a poster image (optional)
4. Submit

Protests are saved to browser localStorage and merge with historical data.

### Via JSON (Manual)
Add to `data/protests.json`:
```json
{
  "id": "city-year",
  "city": "City Name",
  "country": "Country",
  "lat": 0.0,
  "lng": 0.0,
  "era": "2025",
  "movement": "Movement Name",
  "posters": [
    {
      "title": "Poster Title",
      "year": "2025",
      "desc": "Historical context and significance",
      "svgKey": "custom-svg-key"
    }
  ]
}
```

## Adding New Poster Designs

To create a new poster design:

1. Add SVG generator to `js/posters.js`:
```javascript
'your-key': `<svg ${s}><rect width="${w}" height="${h}" fill="#1a1a1a"/>
  // Your SVG content here
</svg>`,
```

2. Reference in protests.json: `"svgKey": "your-key"`

**Tips:**
- Use `${w}`, `${h}`, `${scl}` for responsive sizing
- Keep colors within the brand palette
- Test at both thumbnail and full sizes

## Technology Stack

- **Canvas API** for 3D globe rendering
- **HTML5** for semantic markup
- **CSS3** for layout and animations
- **Vanilla JavaScript** (no dependencies)
- **localStorage** for persistence
- **JSON** for structured data

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Tablets (iPad, Android)

Mobile phones: Limited (fullscreen canvas layout)

## Customization

### Colors
Edit CSS variables in `css/main.css`:
```css
:root {
  --ink: #060810;      /* Dark background */
  --paper: #f0ead8;    /* Light text */
  --red: #d42b1e;      /* Accent color */
  --gold: #e8a020;     /* Secondary accent */
  --cyan: #00c8e0;     /* Grid/glow */
}
```

### Globe Appearance
In `js/globe.js`:
- `CONTINENTS` - Land masses and coastlines
- `drawGrid()` - Latitude/longitude lines
- Gradients in `drawGlobe()` - Ocean, atmosphere, lighting

### Timeline Eras
In `data/protests.json`:
```json
"timelines": [
  { "era": "2025", "label": "Your Era" }
]
```

Then add corresponding button in `index.html`:
```html
<div class="rail-era" data-era="2025" onclick="focusEra('2025')">
  <div class="rail-dot"></div><span class="rail-label">2025</span>
</div>
```

## Deployment

### Local Development
```bash
# Start a local server (Python 3)
python -m http.server 8000

# Or using http-server (Node)
npx http-server
```

Visit `http://localhost:8000`

### Static Hosting
Upload all files to any static hosting service:
- GitHub Pages
- Netlify
- Vercel
- AWS S3

No backend required—everything runs client-side.

## Data Persistence

User contributions are saved to browser localStorage:
- Key: `voices_user_locations`
- Value: JSON array of user-added protests
- Persists across sessions in same browser

**Note:** Clearing browser data will lose user contributions.

## Future Enhancements

- [ ] Backend API for cloud persistence
- [ ] Advanced search and filtering
- [ ] User accounts and authentication
- [ ] Annotation/commenting on posters
- [ ] Social sharing
- [ ] Multi-language support
- [ ] Timeline scrubber slider
- [ ] VR/AR viewing modes

## Historical Sources

Poster information sourced from:
- Books: *A History of Propaganda in the 20th Century*
- Museums: IWM, MoMA, V&A
- Archives: Internet Archive, Library of Congress
- Academic: Oxford, Stanford protest studies

## License

Open source. Use, modify, distribute freely.

## Credits

Created as an interactive archive of resistance movements that shaped our world.

---

**Questions?** Check the code comments or explore the project structure above.
