// map.js: initialize leaflet map, marker, and track polyline
// Requires leaflet.js to be included in page
const DEFAULT_COORDS = [1.0456, 103.9019];

let map, shipMarker, trackPolyline, centerOnShip = false, trackVisible = true;
window.centerOnShip = centerOnShip;

function initMap() {
    map = L.map('map', { zoomControl: true }).setView(DEFAULT_COORDS, 6);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '© OpenStreetMap'
    }).addTo(map);

    shipMarker = L.marker(DEFAULT_COORDS).addTo(map).bindPopup('Ship location');
    trackPolyline = L.polyline([], { weight: 3 }).addTo(map);

    window.shipMarker = shipMarker;
    window.trackPolyline = trackPolyline;
}

function centerMapOn(latlng) {
    if (!map) return;
    map.setView(latlng, 10, { animate: true });
}

document.addEventListener('DOMContentLoaded', () => {
    initMap();

    document.getElementById('centerMap')?.addEventListener('click', () => {
        if (shipMarker) {
            map.setView(shipMarker.getLatLng(), 10, { animate: true });
        }
    });

    document.getElementById('toggleHistory')?.addEventListener('click', () => {
        trackVisible = !trackVisible;
        if (trackVisible) map.addLayer(trackPolyline);
        else map.removeLayer(trackPolyline);
    });

    // If backend has history endpoint, fetch and draw polyline once
    fetch('http://127.0.0.1:8000/api/gps/?ordering=-timestamp&limit=50') // endpoint may differ
        .then(r => r.json()).then(data => {
            if (!Array.isArray(data)) return;
            const coords = data.map(d => [d.latitude, d.longitude]).reverse();
            if (coords.length) {
                trackPolyline.setLatLngs(coords);
                shipMarker.setLatLng(coords[coords.length - 1]);
                map.fitBounds(trackPolyline.getBounds(), { padding: [50,50] });
            }
        }).catch(()=>{ /* silent */ });
});
