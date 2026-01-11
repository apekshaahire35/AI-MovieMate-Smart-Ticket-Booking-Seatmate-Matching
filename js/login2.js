function showError(id, message) {
  const el = document.getElementById('err-' + id);
  if (el) { el.textContent = message; el.classList.add('show'); }
}
function clearErrors() {
  document.querySelectorAll('.error').forEach(e => e.classList.remove('show'));
}
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
document.getElementById('signupForm').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  clearErrors();
  const firstName = document.getElementById('firstName').value.trim();
  const lastName  = document.getElementById('lastName').value.trim();
  const email     = document.getElementById('email').value.trim();
  const phone     = document.getElementById('phone').value.trim();
  const password  = document.getElementById('password').value;
  const confirm   = document.getElementById('confirmPassword').value;
  const terms     = document.getElementById('terms').checked;
  let valid = true;
  if (!firstName) showError('firstName','First name required'), valid=false;
  if (!lastName) showError('lastName','Last name required'), valid=false;
  if (!emailRe.test(email)) showError('email','Enter a valid email address'), valid=false;
  if (!/^\d{10}$/.test(phone)) showError('phone','Phone must be exactly 10 digits (numbers only)'), valid=false;
  if (password.length < 6) showError('password','Password must be at least 6 characters'), valid=false;
  if (password !== confirm) showError('confirmPassword','Passwords do not match'), valid=false;
  if (!terms) { alert('Please agree to the Terms of Service and Privacy Policy.'); valid=false; }
  if (!valid) {
    const firstErr = document.querySelector('.error.show');
    if (firstErr) document.getElementById(firstErr.id.replace('err-','')).focus();
    return;
  } 
  const payload = { firstName, lastName, email, phone, password };
  try {
    const res = await fetch('http://127.0.0.1:5000/register', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      let msg = 'Registration failed. Try again.';
      try { const json = await res.json(); if (json && json.message) msg = json.message; } catch{}
      alert(msg);
      return;
    }
  } catch (err) {
    console.warn('Backend not reachable, demo popup will still show.', err);
  }
  const overlay = document.getElementById('overlay');
  overlay.classList.add('show');
  overlay.setAttribute('aria-hidden','false');
  setTimeout(()=> {
    overlay.classList.remove('show');
    overlay.setAttribute('aria-hidden','true');
    window.location.href = 'homepage.html';
  }, 1800);
});
document.getElementById('phone').addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/\D/g,'').slice(0,10);
});
