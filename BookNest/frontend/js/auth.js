// ============================================================
//  auth.js  Sign up / Sign in fetch to backend
// ============================================================

// --- Storage helpers ---
function getSession()      { return JSON.parse(localStorage.getItem('booknest-session') || 'null'); }
function saveSession(user) { localStorage.setItem('booknest-session', JSON.stringify(user)); }
function clearSession()    { localStorage.removeItem('booknest-session'); }

// --- Auth button state ---
function updateAuthBtn() {
  const btn     = document.getElementById('auth-btn');
  const session = getSession();

  if (session) {
    btn.textContent = 'Sign Out';
    btn.classList.add('signed-in');
    btn.removeAttribute('data-page');
    btn.onclick = () => {
      clearSession();
      updateAuthBtn();
      showToast('You have been signed out.');
      showPage('home');
    };
  } else {
    btn.textContent = 'Sign In';
    btn.classList.remove('signed-in');
    btn.setAttribute('data-page', 'signin');
    btn.onclick = null;
  }
  
  const adminNav = document.getElementById('nav-admin');
  if (adminNav) {
    if (session && session.email === 'admin@gmail.com') {
      adminNav.classList.remove('hidden');
    } else {
      adminNav.classList.add('hidden');
    }
  }
}

// --- Sign Up ---
document.getElementById('signup-form').addEventListener('submit', async e => {
  e.preventDefault();

  const nameEl  = document.getElementById('signup-name');
  const emailEl = document.getElementById('signup-email');
  const passEl  = document.getElementById('signup-password');
  const phoneEl = document.getElementById('signup-phone');
  const cityEl = document.getElementById('signup-city');
  const addressEl = document.getElementById('signup-address');

  const nameErr  = document.getElementById('signup-name-error');
  const emailErr = document.getElementById('signup-email-error');
  const passErr  = document.getElementById('signup-password-error');
  const phoneErr = document.getElementById('signup-phone-error');
  const cityErr = document.getElementById('signup-city-error');
  const addressErr = document.getElementById('signup-address-error');
  const formErr  = document.getElementById('signup-error');

  [nameEl, emailEl, passEl, phoneEl, cityEl, addressEl].forEach(el => el.classList.remove('invalid'));
  [nameErr, emailErr, passErr, phoneErr, cityErr, addressErr].forEach(el => el.textContent = '');
  formErr.classList.add('hidden');

  let valid = true;

  if (nameEl.value.trim().length < 2) {
    nameErr.textContent = 'Enter your full name.';
    nameEl.classList.add('invalid');
    valid = false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(emailEl.value.trim())) {
    emailErr.textContent = 'Enter a valid email address.';
    emailEl.classList.add('invalid');
    valid = false;
  }

  const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@#$%\^&\*\!\?]).{12,}$/;
  if (!passRegex.test(passEl.value)) {
    passErr.textContent = 'Password must be 12-14+ chars with uppercase, lowercase, numbers, and symbols (@, #, $, %).';
    passEl.classList.add('invalid');
    valid = false;
  }

  if (phoneEl.value.trim().length < 6) {
    phoneErr.textContent = 'Phone must be at least 6 characters.';
    phoneEl.classList.add('invalid');
    valid = false;
  }

  if (cityEl.value.trim().length < 2) {
    cityErr.textContent = 'Enter a valid city.';
    cityEl.classList.add('invalid');
    valid = false;
  }

  if (addressEl.value.trim().length < 4) {
    addressErr.textContent = 'Enter a valid address.';
    addressEl.classList.add('invalid');
    valid = false;
  }

  if (!valid) return;

  const emailLower = emailEl.value.trim().toLowerCase();
  
  try {
    const response = await fetch(`${BOOKNEST_API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: nameEl.value.trim(),
        email: emailLower,
        password: passEl.value,
        shippingAddress: {
          phone: phoneEl.value.trim(),
          city: cityEl.value.trim(),
          address: addressEl.value.trim()
        }
      })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      formErr.textContent = data.message || 'Registration failed.';
      formErr.classList.remove('hidden');
      return;
    }

    saveSession(data);
    e.target.reset();
    updateAuthBtn();
    showToast(`Welcome, ${data.name.split(' ')[0]}!`);
    showPage('home');
    
  } catch (err) {
    formErr.textContent = 'Failed to connect to server.';
    formErr.classList.remove('hidden');
  }
});

// --- Sign In ---
document.getElementById('signin-form').addEventListener('submit', async e => {
  e.preventDefault();

  const emailEl = document.getElementById('signin-email');
  const passEl  = document.getElementById('signin-password');

  const emailErr = document.getElementById('signin-email-error');
  const passErr  = document.getElementById('signin-password-error');
  const formErr  = document.getElementById('signin-error');

  [emailEl, passEl].forEach(el => el.classList.remove('invalid'));
  [emailErr, passErr].forEach(el => el.textContent = '');
  formErr.classList.add('hidden');

  let valid = true;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(emailEl.value.trim())) {
    emailErr.textContent = 'Enter a valid email address.';
    emailEl.classList.add('invalid');
    valid = false;
  }

  if (passEl.value.length === 0) {
    passErr.textContent = 'Enter your password.';
    passEl.classList.add('invalid');
    valid = false;
  }

  if (!valid) return;

  const emailLower = emailEl.value.trim().toLowerCase();

  try {
    const response = await fetch(`${BOOKNEST_API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: emailLower,
        password: passEl.value
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      formErr.textContent = data.message || 'Invalid email or password.';
      formErr.classList.remove('hidden');
      return;
    }

    saveSession(data);
    e.target.reset();
    updateAuthBtn();
    showToast(`Welcome back, ${data.name.split(' ')[0]}!`);
    showPage('home');
    
  } catch (err) {
    formErr.textContent = 'Failed to connect to server.';
    formErr.classList.remove('hidden');
  }
});

// Init on load
updateAuthBtn();
