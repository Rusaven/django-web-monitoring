// Simple auth helpers for register/login pages
// Note: This frontend expects the API at http://127.0.0.1:8000/api/

const API_BASE = 'http://127.0.0.1:8000/api/';

function storeToken(token) {
    localStorage.setItem('mm_token', token);
}

function getToken() {
    return localStorage.getItem('mm_token');
}

function showError(elementId, msg) {
    const el = document.getElementById(elementId);
    if (el) el.textContent = msg;
}

// LOGIN FORM
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        showError('error-message', '');
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        try {
            const res = await fetch(API_BASE + 'login/', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({username, password})
            });
            if (!res.ok) {
                const err = await res.json();
                showError('error-message', err.detail || err.error || JSON.stringify(err));
                return;
            }
            const data = await res.json();
            storeToken(data.token);
            window.location.href = 'index.html';
        } catch (err) {
            showError('error-message', 'Network error');
            console.error(err);
        }
    });
}

// REGISTER FORM
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        showError('error-message', '');
        const payload = {
            username: document.getElementById('username').value.trim(),
            email: document.getElementById('email').value.trim(),
            first_name: document.getElementById('first_name').value.trim(),
            last_name: document.getElementById('last_name').value.trim(),
            password: document.getElementById('password').value,
            password_confirm: document.getElementById('password_confirm').value
        };

        if (payload.password !== payload.password_confirm) {
            showError('error-message', 'Passwords do not match');
            return;
        }

        try {
            const res = await fetch(API_BASE + 'register/', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(payload)
            });
            if (!res.ok) {
                const err = await res.json();
                showError('error-message', err.detail || JSON.stringify(err));
                return;
            }
            const data = await res.json();
            // if backend returns token
            if (data.token) storeToken(data.token);
            window.location.href = 'index.html';
        } catch (err) {
            showError('error-message', 'Network error');
            console.error(err);
        }
    });
}
