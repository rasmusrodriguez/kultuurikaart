# Clickable prototype

A static prototype for showing to the organisations. Open `index.html` through a local web server, for example `python3 -m http.server` run in this folder. Opening the file directly won't load the map data.

- Visitor view: map, list and grid; events and places; filters by date, county and tag; search; "near me"; detail pages; ET/EN.
- `#kiosk`: touchscreen info point (station fixed at Viscosa, idle screen after 60 s, QR codes).
- `#toimetaja`: organisation editor mock (data sources, imported events with a visibility toggle, auto-filled profile).

Organisations and places are real, with approximate coordinates. Events, opening hours and sync times are samples.
Photos: Wikimedia Commons (authors and licences in `data.js` and under "Fotode autorid" in the app). County boundaries: geoBoundaries (CC BY 4.0). Map library: MapLibre GL JS (BSD-3).
