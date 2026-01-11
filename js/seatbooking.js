/* ---------- Config & state ---------- */
const categories = [
  { name: 'SILVER', rows: ['A', 'B', 'C'], price: 120, cls: 'silver' },
  { name: 'GOLD', rows: ['D', 'E', 'F', 'G', 'H'], price: 190, cls: 'gold' },
  { name: 'PLATINUM', rows: ['I', 'J', 'K', 'L', 'M'], price: 340, cls: 'platinum' }
];
const COLS = 12;
/* ---------- Query / DOM refs ---------- */
const q = new URLSearchParams(window.location.search);
let theater = q.get('theater');
let movie = q.get('movie');
let showtime = q.get('time');
const statusParam = (q.get('status') || 'available').toLowerCase();
// DOM references
const movieTitleEl = document.getElementById('movieTitle');
const movieMetaEl = document.getElementById('movieMeta');
const seatContainer = document.getElementById('seatContainer');
const pMovie = document.getElementById('pMovie');
const pTheater = document.getElementById('pTheater');
const pShow = document.getElementById('pShow');
const pSeats = document.getElementById('pSeats');
const pTickets = document.getElementById('pTickets');
const pSnacks = document.getElementById('pSnacks');
const subTotalEl = document.getElementById('subTotal');
const discountLine = document.getElementById('discountLine');
const contactInput = document.getElementById('contactInput');
const voucherCard = document.getElementById('voucherCard');
const voucherPopup = document.getElementById('voucherPopup');
const voucherClose = document.getElementById('voucherClose');
const confettiCanvas = document.getElementById('confettiCanvas');
const modalBackdrop = document.getElementById('modalBackdrop');
const snacksListEl = document.getElementById('snacksList');
const drinksListEl = document.getElementById('drinksList');
const interestedBtn = document.getElementById('interestedBtn');
const notInterestedBtn = document.getElementById('notInterestedBtn');
const modalConfirm = document.getElementById('modalConfirm');
const modalCancel = document.getElementById('modalCancel');
const modalSnackTotalEl = document.getElementById('modalSnackTotal');
const proceedBtnEl = document.getElementById('proceedBtn');

/* ---------- Runtime state ---------- */
let showKey;
let bookedSet = new Set();
let selectedSeats = [];
// Demo: some seats will appear booked
const demoBookedSeats = ['A1', 'A2', 'B5', 'C3', 'D8'];
demoBookedSeats.forEach(s => bookedSet.add(s));

let snackItems = [];
let snackCart = {};
let tempSnackCart = null;
let voucher = null;
let snackTotal = 0;
/* ---------- Restore state per show ---------- */
function restoreState() {
  const savedGlobalState = JSON.parse(localStorage.getItem('movieBookingState') || '{}');
  if (!theater || !movie || !showtime) {
    if (savedGlobalState.theater) {
      if (!theater) theater = savedGlobalState.theater;
      if (!movie) movie = savedGlobalState.movie;
      if (!showtime) showtime = savedGlobalState.time;
    } else {
      const keys = Object.keys(savedGlobalState);
      if (keys.length) {
        const firstKey = keys[0];
        const entry = savedGlobalState[firstKey];
        if (!theater && entry.theater) theater = entry.theater;
        if (!movie && entry.movie) movie = entry.movie;
        if (!showtime && entry.showtime) showtime = entry.showtime;
      }
    }
  }
  showKey = `${theater}|${movie}|${showtime}`;
  if (savedGlobalState[showKey]) {
    const state = savedGlobalState[showKey];
    selectedSeats = state.selectedSeats ? state.selectedSeats.slice() : [];
    snackCart = state.snackCart ? { ...state.snackCart } : {};
    voucher = state.voucher ? { ...state.voucher } : null;
  }
  movieTitleEl && (movieTitleEl.textContent = movie || '—');
  movieMetaEl && (movieMetaEl.textContent = `${theater || '—'} — ${showtime || '—'}`);
  updateSummary();
}

/* ---------- Helpers for storage / API fallback ---------- */
async function fetchBookedFromApi() {
  try {
    const res = await fetch(`/api/booked?theater=${encodeURIComponent(theater)}&movie=${encodeURIComponent(movie)}&time=${encodeURIComponent(showtime)}`);
    if (!res.ok) throw new Error('no api');
    const json = await res.json();
    if (Array.isArray(json.booked)) return json.booked;
    return [];
  } catch (e) {
    try {
      const store = JSON.parse(localStorage.getItem('bookings_demo') || '{}');
      return store[showKey] ? store[showKey].booked : [];
    } catch (_) { return []; }
  }
}
async function persistBookingApi(payload) {
  try {
    const res = await fetch('/api/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!res.ok) throw new Error('no api');
    return await res.json();
  } catch (e) {
    const raw = localStorage.getItem('bookings_demo') || '{}';
    const store = JSON.parse(raw);
    store[showKey] = store[showKey] || { booked: [] };
    store[showKey].booked = Array.from(new Set([...(store[showKey].booked || []), ...payload.seats]));
    localStorage.setItem('bookings_demo', JSON.stringify(store));
    return { ok: true, stored: 'local' };
  }
}
/* ---------- Build Hall ---------- */
/* ---------- Build Hall ---------- */
async function buildHall() {
  // Fetch already booked seats from API or localStorage
  const booked = await fetchBookedFromApi();
  booked.forEach(b => bookedSet.add(b));

  seatContainer.innerHTML = '';

  categories.forEach(cat => {
    const block = document.createElement('div');
    block.className = 'category-block';

    const hdr = document.createElement('div');
    hdr.className = 'category-header';
    hdr.innerHTML = `<div class="category-label">${cat.name}</div><div class="category-price">₹${cat.price}</div>`;
    block.appendChild(hdr);

    const rowsWrap = document.createElement('div');
    rowsWrap.className = 'rows';

    cat.rows.forEach(row => {
      const rowEl = document.createElement('div');
      rowEl.className = 'row';

      const label = document.createElement('div');
      label.className = 'row-label';
      label.textContent = row;
      rowEl.appendChild(label);

      for (let s = 1; s <= COLS; s++) {
        const id = `${row}${s}`;
        const seat = document.createElement('div');
        seat.className = `seat ${cat.cls}`;
        seat.dataset.id = id;
        seat.dataset.price = cat.price;
        seat.textContent = s;

        if (bookedSet.has(id)) {
          seat.classList.add('booked'); // already booked
        } else {
          seat.addEventListener('click', seatClick); // selectable
        }

        // Restore previously selected seats
        if (selectedSeats.includes(id) && !seat.classList.contains('booked')) {
          seat.classList.add('selected');
          bookedSet.add(id); // lock it immediately
        }

        rowEl.appendChild(seat);
      }
      rowsWrap.appendChild(rowEl);
    });

    block.appendChild(rowsWrap);
    seatContainer.appendChild(block);
  });

  updateSummary();
}

/* ---------- Seat Click Handler ---------- */
async function seatClick(e) {
  const el = e.currentTarget;
  if (el.classList.contains('booked')) return;

  const id = el.dataset.id;

  if (el.classList.contains('selected')) {
    // Unselect seat
    el.classList.remove('selected');
    selectedSeats = selectedSeats.filter(x => x !== id);

    // Unlock seat
    bookedSet.delete(id);
    const demoStore = JSON.parse(localStorage.getItem('bookings_demo') || '{}');
    if (demoStore[showKey] && demoStore[showKey].booked) {
      demoStore[showKey].booked = demoStore[showKey].booked.filter(s => s !== id);
      localStorage.setItem('bookings_demo', JSON.stringify(demoStore));
    }
  } else {
    // Select and lock seat
    el.classList.add('selected');
    el.classList.add('booked'); // mark as booked visually
    selectedSeats.push(id);
    bookedSet.add(id);

    // Persist immediately to localStorage
    const demoStore = JSON.parse(localStorage.getItem('bookings_demo') || '{}');
    demoStore[showKey] = demoStore[showKey] || { booked: [] };
    demoStore[showKey].booked = Array.from(new Set([...(demoStore[showKey].booked || []), id]));
    localStorage.setItem('bookings_demo', JSON.stringify(demoStore));

    // Optional: persist to API
    // await persistBookingApi({ seats: [id], theater, movie, time: showtime });
  }

  updateSummary();
}

/* ---------- Summary ---------- */
function updateSummary() {
  pMovie && (pMovie.textContent = movie || '—');
  pTheater && (pTheater.textContent = theater || '—');
  pShow && (pShow.textContent = showtime || '—');
  pSeats && (pSeats.textContent = selectedSeats.length ? selectedSeats.join(', ') : '—');
  pTickets && (pTickets.textContent = selectedSeats.length ? `${selectedSeats.length} tickets` : '—');
  const ticketTotal = selectedSeats.reduce((sum, id) => {
    const el = document.querySelector(`.seat[data-id="${id}"]`);
    return sum + (el ? parseInt(el.dataset.price || 0, 10) : 0);
  }, 0);
  snackTotal = Object.keys(snackCart).reduce((sum, k) => {
    const it = snackItems.find(x => x.id === k);
    return sum + (it ? it.price * snackCart[k] : 0);
  }, 0);
  pSnacks && (pSnacks.textContent = `₹${snackTotal}`);
  let subtotal = ticketTotal + snackTotal;
  let discount = 0;
  if (voucher && voucher.pct) {
    discount = Math.round(subtotal * voucher.pct / 100);
    discountLine && (discountLine.style.display = 'block');
    discountLine && (discountLine.textContent = `Voucher applied: ${voucher.pct}% off — saved ₹${discount}`);
  } else {
    discountLine && (discountLine.style.display = 'none');
  }
  subTotalEl && (subTotalEl.textContent = subtotal - discount);

  // Persist per-show state
  const savedState = JSON.parse(localStorage.getItem('movieBookingState') || '{}');
  savedState[showKey] = { theater, movie, showtime, selectedSeats, snackCart, voucher };
  localStorage.setItem('movieBookingState', JSON.stringify(savedState));
}

/* ---------- Snacks ---------- */
function initSnackItems() {
  snackItems = [
    { id: 'pop_small', name: 'Popcorn (S)', price: 120, img: '../img/popcorn.jpg' },
    { id: 'pop_med', name: 'Popcorn (M)', price: 180, img: '../img/popcorn.jpg' },
    { id: 'pop_large', name: 'Popcorn (L)', price: 250, img: '../img/popcorn.jpg' },
    { id: 'nachos', name: 'Nachos', price: 150, img: '../img/nachos.jpg' },
    { id: 'fries', name: 'Fries', price: 110, img: '../img/fries.jpg' },
    { id: 'cheese', name: 'Cheese Sticks', price: 160, img: '../img/cheesestick.jpg' },
    { id: 'hotdog', name: 'Hotdog', price: 180, img: '../img/hotdog.jpg' },
    { id: 'burger', name: 'Burger', price: 220, img: '../img/burger.jpg' },
    { id: 'pizza', name: 'Pizza', price: 230, img: '../img/pizza.jpg' },
    { id: 'choco', name: 'Chocolate Pack', price: 90, img: '../img/chocolate.jpg' },
    { id: 'samosa', name: 'Samosa', price: 70, img: '../img/samosa.jpg' },
    { id: 'panipuri', name: 'Pani Puri', price: 120, img: '../img/panipuri.jpg' },
    { id: 'combo1', name: 'Combo: Pop+Drink', price: 350, img: '../img/popcorn.jpg' },
    { id: 'combo2', name: 'Family Combo', price: 650, img:'../img/combo.jpg' },
    { id: 'icecream', name: 'Ice Cream', price: 110, img: '../img/icecreame.jpg' },
    { id: 'coke', name: 'Coke (500ml)', price: 100, img: '../img/coke.jpg' },
    { id: 'pepsi', name: 'Pepsi (500ml)', price: 100, img: '../img/pepsi.jpg' },
    { id: 'sprite', name: 'Sprite (500ml)', price: 100, img: '../img/sprite.jpg' },
    { id: 'fanta', name: 'Fanta (500ml)', price: 100, img: '../img/fanta.jpg' },
    { id: 'dew', name: 'Mountain Dew (500ml)', price: 100, img:'../img/mountaindew.jpg' }
  ];
}

/* ---------- Voucher ---------- */
function applyVoucherForContact(contact) {
  const usedKey = `voucher_used:${contact}`;
  if (localStorage.getItem(usedKey)) return { ok: false, message: 'Voucher already used for this contact' };
  const code = 'MOVIEMATE10';
  localStorage.setItem(usedKey, '1');
  voucher = { code, pct: 10 };
  return { ok: true, pct: 10 };
}

function showVoucherPopup() {
  if (!voucherPopup) return;
  voucherPopup.style.display = 'flex';
  voucherPopup.setAttribute('aria-hidden', 'false');
  confetti({
    particleCount: 250,
    spread: 140,
    origin: { y: 0.4 }
  });
}
if (voucherClose) {
  voucherClose.addEventListener('click', () => {
    voucherPopup.style.display = 'none';
    voucherPopup.setAttribute('aria-hidden', 'true');
  });
}

/* ---------- Booking (redirect to payment) ---------- */
async function proceedBooking(e) {
  if (e && e.preventDefault) e.preventDefault();
  if (!selectedSeats.length) return alert('Please select at least one seat before proceeding.');
  updateSummary();
  // Save booking data for payment page
  const bookingData = {
    theater: theater || '',
    movie: movie || '',
    show: showtime || '',
    seats: selectedSeats.slice(),
    total: subTotalEl ? parseInt(subTotalEl.textContent || '0', 10) : 0
  };
  localStorage.setItem('bookingData', JSON.stringify(bookingData));
  window.location.href = 'payment.html'; ////////SEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE/////////////////////////////
}
/* ---------- Modal controls & snacks ---------- */
function openSnackModal() {
  tempSnackCart = Object.assign({}, snackCart);
  renderSnackModal();
  setModalControlsEnabled(false);
  if (modalBackdrop) {
    modalBackdrop.style.display = 'flex';
    modalBackdrop.setAttribute('aria-hidden', 'false');
  }
}

function closeSnackModal(commit = false) {
  if (commit) snackCart = Object.assign({}, tempSnackCart);
  tempSnackCart = null;
  if (modalBackdrop) {
    modalBackdrop.style.display = 'none';
    modalBackdrop.setAttribute('aria-hidden', 'true');
  }
  updateSummary();
}

function renderSnackModal() {
  if (!snacksListEl || !drinksListEl) return;
  snacksListEl.innerHTML = '';
  drinksListEl.innerHTML = '';
  const snacks = snackItems.slice(0, 15);
  const drinks = snackItems.slice(15);
  snacks.forEach(it => snacksListEl.appendChild(createModalItem(it)));
  drinks.forEach(it => drinksListEl.appendChild(createModalItem(it)));
  updateModalTotal();
}

function createModalItem(it) {
  const wrap = document.createElement('div'); wrap.className = 'item-card';
  wrap.innerHTML = `
    <img src="${it.img}" alt="${it.name}">
    <div class="item-meta">
      <div class="item-name">${it.name}</div>
      <div class="item-price">₹${it.price}</div>
    </div>
    <div class="qty-controls">
      <button class="dec" data-id="${it.id}" disabled>-</button>
      <div id="qty_${it.id}" style="min-width:20px;text-align:center">${tempSnackCart && tempSnackCart[it.id] ? tempSnackCart[it.id] : 0}</div>
      <button class="inc" data-id="${it.id}" disabled>+</button>
    </div>
  `;
  const inc = wrap.querySelector('.inc');
  const dec = wrap.querySelector('.dec');
  inc && inc.addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.id;
    tempSnackCart[id] = (tempSnackCart[id] || 0) + 1;
    document.getElementById('qty_' + id).textContent = tempSnackCart[id];
    updateModalTotal();
  });
  dec && dec.addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.id;
    tempSnackCart[id] = Math.max(0, (tempSnackCart[id] || 0) - 1);
    if (tempSnackCart[id] === 0) delete tempSnackCart[id];
    document.getElementById('qty_' + id).textContent = tempSnackCart[id] || 0;
    updateModalTotal();
  });
  return wrap;
}

function setModalControlsEnabled(enabled) {
  document.querySelectorAll('.inc, .dec').forEach(btn => btn.disabled = !enabled);
  if (modalConfirm) modalConfirm.disabled = !enabled;
  if (interestedBtn) interestedBtn.style.display = enabled ? 'none' : 'inline-block';
  if (notInterestedBtn) notInterestedBtn.style.display = enabled ? 'none' : 'inline-block';
}

function updateModalTotal() {
  const total = Object.keys(tempSnackCart || {}).reduce((sum, k) => {
    const item = snackItems.find(x => x.id === k); return sum + (item ? item.price * tempSnackCart[k] : 0);
  }, 0);
  if (modalSnackTotalEl) modalSnackTotalEl.textContent = total;
}

/* ---------- Initialization ---------- */
(async function init() {
  initSnackItems();
  restoreState();
  await buildHall();

  // Modal listeners
  const addSnacksBtn = document.getElementById('addSnacksBtn');
  addSnacksBtn && addSnacksBtn.addEventListener('click', openSnackModal);
  notInterestedBtn && notInterestedBtn.addEventListener('click', () => closeSnackModal(false));
  interestedBtn && interestedBtn.addEventListener('click', () => setModalControlsEnabled(true));
  modalCancel && modalCancel.addEventListener('click', () => closeSnackModal(false));
  modalConfirm && modalConfirm.addEventListener('click', () => closeSnackModal(true));

  // Voucher
  voucherCard && voucherCard.addEventListener('click', () => {
    const contact = (contactInput && contactInput.value || '').trim();
    if (!contact) return alert('Enter contact first');
    const res = applyVoucherForContact(contact);
    if (res.ok) showVoucherPopup();
    else alert(res.message || 'Voucher not applicable');
  });

  // Proceed to payment
  let proceedEl = proceedBtnEl || document.getElementById('btnProceed');
  if (!proceedEl) {
    proceedEl = Array.from(document.querySelectorAll('button, a')).find(el => {
      return el.textContent && /proceed/i.test(el.textContent);
    });
  }
  if (proceedEl) {
    proceedEl.addEventListener('click', proceedBooking);
  } else {
    console.warn('Proceed button not found: please add id="proceedBtn" to your Proceed button.');
  }
})();
