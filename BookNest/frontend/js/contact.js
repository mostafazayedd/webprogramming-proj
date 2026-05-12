// ============================================================
//  contact.js  Contact form validation
// ============================================================
document.getElementById('contact-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const nameEl    = document.getElementById('name');
  const emailEl   = document.getElementById('email');
  const messageEl = document.getElementById('message');

  const nameErr    = document.getElementById('name-error');
  const emailErr   = document.getElementById('email-error');
  const messageErr = document.getElementById('message-error');

  let valid = true;

  [nameEl, emailEl, messageEl].forEach(el => el.classList.remove('invalid'));
  [nameErr, emailErr, messageErr].forEach(el => el.textContent = '');

  if (nameEl.value.trim().length < 2) {
    nameErr.textContent = 'Please enter your name.';
    nameEl.classList.add('invalid');
    valid = false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(emailEl.value.trim())) {
    emailErr.textContent = 'Enter a valid email address.';
    emailEl.classList.add('invalid');
    valid = false;
  }

  if (messageEl.value.trim().length < 10) {
    messageErr.textContent = 'Message must be at least 10 characters.';
    messageEl.classList.add('invalid');
    valid = false;
  }

  if (!valid) return;

  try {
    const response = await fetch(`${BOOKNEST_API_BASE}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: nameEl.value.trim(),
        email: emailEl.value.trim().toLowerCase(),
        message: messageEl.value.trim(),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to send message');
    }

    const success = document.getElementById('form-success');
    success.classList.remove('hidden');
    e.target.reset();
    setTimeout(() => success.classList.add('hidden'), 3000);
  } catch (err) {
    showToast(err.message || 'Failed to send message');
  }
});
