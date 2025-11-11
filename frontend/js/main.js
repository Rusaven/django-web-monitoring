// main.js: ties UI, fetches latest GPS & fuel, updates UI and fuel gauge

const API_BASE = 'http://127.0.0.1:8000/api/';
const token = localStorage.getItem('mm_token');

const usernameDisplay = document.getElementById('username-display');
const logoutBtn = document.getElementById('logoutBtn');

if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('mm_token');
        window.location.href = 'login.html';
    });
}

// If no token, redirect to login (basic guard)
if (!token && window.location.pathname.endsWith('index.html')) {
    window.location.href = 'login.html';
}

// fetch current user (optional)
async function fetchCurrentUser() {
    if (!token) return;
    try {
        const res = await fetch(API_BASE + 'auth/user/', {
            headers: { 'Authorization': 'Token ' + token }
        });
        if (!res.ok) return;
        const data = await res.json();
        if (usernameDisplay) usernameDisplay.textContent = data.username || '';
    } catch (e) {
        console.warn('Could not fetch user', e);
    }
}

fetchCurrentUser();

// update UI with GPS & fuel
async function fetchLatestData(shipId = 1) {
    try {
        // latest GPS — use list endpoint and take first (or implement /latest in your backend)
        const gpsRes = await fetch(API_BASE + `gps/?ship=${shipId}`, { headers: { 'Authorization': 'Token ' + token }});
        const gpsDataList = gpsRes.ok ? await gpsRes.json() : [];
        const gps = Array.isArray(gpsDataList) && gpsDataList.length ? gpsDataList[0] : null;

        const fuelRes = await fetch(API_BASE + `fuel/?ship=${shipId}`, { headers: { 'Authorization': 'Token ' + token }});
        const fuelDataList = fuelRes.ok ? await fuelRes.json() : [];
        const fuel = Array.isArray(fuelDataList) && fuelDataList.length ? fuelDataList[0] : null;

        if (gps) {
            document.getElementById('latitude').textContent = gps.latitude.toFixed(6);
            document.getElementById('longitude').textContent = gps.longitude.toFixed(6);
            document.getElementById('speed').textContent = gps.speed.toFixed(2) + ' kn';
            document.getElementById('course').textContent = gps.course.toFixed(1) + '°';
            document.getElementById('gps-timestamp').textContent = new Date(gps.timestamp).toLocaleString();
            // center map marker (if map present)
            if (window.shipMarker) {
                const latlng = [gps.latitude, gps.longitude];
                window.shipMarker.setLatLng(latlng);
                if (window.centerOnShip) centerMapOn(latlng);
            }
        }

        if (fuel) {
            const pct = Math.round(fuel.fuel_percentage);
            updateFuelGauge(pct, Math.round(fuel.fuel_level));
        }
    } catch (err) {
        console.error('Error fetching data', err);
    }
}

function updateFuelGauge(percent, liters) {
    const arc = document.getElementById('fuelArc');
    const textPct = document.getElementById('fuelPercentage');
    const textVol = document.getElementById('fuelVolume');

    if (!arc || !textPct || !textVol) return;
    const circumference = 2 * Math.PI * 80; // r=80
    const offset = circumference * (1 - (percent / 100));
    arc.style.strokeDashoffset = offset;
    textPct.textContent = `${percent}%`;
    textVol.textContent = `${liters} L`;
}

// poll every 5 seconds
setInterval(() => fetchLatestData(document.getElementById('shipSelect')?.value || 1), 5000);
fetchLatestData();
