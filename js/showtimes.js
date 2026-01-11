// -------------------- THEATER DATA --------------------
const theaterData = {
  "PVR Cinemas": { name: "PVR Cinemas: Andheri", address: "Citi Mall, New Link Road, Andheri West, Mumbai", distance: "5.2 km" },
  "INOX": { name: "INOX: Nariman Point", address: "CR2 Mall, Barrister Rajni Patel Marg, Nariman Point, Mumbai", distance: "6.8 km" },
  "Cinepolis": { name: "Cinepolis: Thane", address: "Viviana Mall, Eastern Express Hwy, Thane West, Mumbai", distance: "9.1 km" },
  "Carnival Cinemas": { name: "Carnival Cinemas: Kurla", address: "Phoenix Marketcity Mall, LBS Road, Kurla West, Mumbai", distance: "4.5 km" },
  "Miraj Cinemas": { name: "Miraj Cinemas: Borivali", address: "Raghuleela Mall, Borivali West, Mumbai", distance: "12.3 km" },
  "CityPride": { name: "CityPride: Chembur", address: "Cubic Mall, Chembur East, Mumbai", distance: "3.2 km" },
  "Movietime": { name: "Movietime: Malad", address: "Inorbit Mall, Link Road, Malad West, Mumbai", distance: "7.4 km" }
};

// -------------------- MOVIE POOL --------------------
const moviePool = [
  { title: "Dabang ", language: "Hindi, 2D" },
  { title: "3 Idiots", language: "Hindi, 2D" },
  { title: "Zindagi Na Milegi Dobara", language: "Hindi, 2D" },
  { title: "Harry Potter", language: "English, 3D" },
  { title: "Stranger Things", language: "English, 2D" },
  { title: "Taare Zameen Par", language: "Hindi, 2D" },
  { title: "Phir Hera Pheri", language: "Hindi, 2D" },
  { title: "Bhool Bhulaiyaa", language: "Hindi, 2D" },
  { title: "Asur", language: "Hindi, 2D" },
  { title: "Sector 36", language: "Hindi, 2D" },
  { title: "Inception", language: "English, IMAX" },
  { title: "Oppenheimer", language: "English, IMAX" },
  { title: "Avatar: The Way of Water", language: "English, 3D" },
  { title: "Joker", language: "English, 2D" },
  { title: "Dune 2", language: "English, 2D" },
  { title: "KGF 2", language: "Hindi, IMAX" },
  { title: "Kalki 2898 AD", language: "Telugu, 3D" }
];

// -------------------- ADMIN MOVIES --------------------
let adminMovies = [];
async function fetchAdminMovies() {
  try {
    const res = await fetch("http://localhost:5004/api/movies"); // your admin API
    adminMovies = await res.json();
    // Ensure admin movies have language property
    adminMovies = adminMovies.map(m => ({
      title: m.title,
      language: m.language || "Unknown"
    }));
  } catch (err) {
    console.error("Failed to fetch admin movies:", err);
  }
}

// -------------------- SHOW GENERATION --------------------
function generateShows() {
  const slots = ["08:30 AM", "10:15 AM", "12:45 PM", "03:00 PM", "05:30 PM", "07:45 PM", "09:30 PM"];
  const statuses = ["available", "fast", "full"];
  const count = 3 + Math.floor(Math.random() * 2); // 3–4 shows per movie
  return slots.slice(0, count).map(time => ({
    time,
    price: 120 + Math.floor(Math.random() * 200),
    status: statuses[Math.floor(Math.random() * statuses.length)]
  }));
}

// -------------------- BUILD MOVIE DATA --------------------
function buildMovieData(theater) {
  let movies = [];

  if (theater === "PVR Cinemas" && adminMovies.length > 0) {
    // Admin movies first
    movies = [...adminMovies];
    // Add other pool movies, skipping duplicates, up to 8 movies total
    moviePool.forEach(m => {
      if (!movies.find(am => am.title === m.title) && movies.length < 8) {
        movies.push(m);
      }
    });
  } else {
    // Other theaters: just take first 8 from pool
    movies = moviePool.slice(0, 8);
  }

  return movies.map(m => ({
    title: m.title,
    language: m.language,
    shows: generateShows()
  }));
}

// -------------------- GLOBAL MOVIE DATA --------------------
let movieData = { Today: {}, Tomorrow: {}, Sep9: {}, Sep10: {} };

// -------------------- INIT FUNCTION --------------------
const urlParams = new URLSearchParams(window.location.search);
const theaterKey = urlParams.get("theater") || "PVR Cinemas";

async function initMovieData() {
  await fetchAdminMovies();

  Object.keys(theaterData).forEach(theater => {
    movieData.Today[theater] = buildMovieData(theater);
    movieData.Tomorrow[theater] = buildMovieData(theater);
    movieData.Sep9[theater] = buildMovieData(theater);
    movieData.Sep10[theater] = buildMovieData(theater);
  });

  renderFor("Today", theaterKey);
}

// -------------------- RENDER FUNCTION --------------------
const movieListArea = document.getElementById("movieListArea");
const priceFilter = document.getElementById("priceFilter");
const timeFilter = document.getElementById("timeFilter");

function renderFor(dateKey, theaterKey) {
  const movies = movieData[dateKey][theaterKey] || [];
  movieListArea.innerHTML = "";

  if (movies.length === 0) {
    movieListArea.innerHTML = '<div style="padding:20px;color:#aaa">No shows available.</div>';
    return;
  }

  movies.forEach(movie => {
    const card = document.createElement("div");
    card.className = "movie-card";

    const showsHTML = movie.shows.map(s => {
      const statusText =
        s.status === "available" ? "🟢 Available" :
        s.status === "fast" ? "🟡 Fast Filling" : "🔴 Almost Full";

      return `<button class="time-btn" data-time="${s.time}" data-price="${s.price}">
                <div class="time-top">${s.time}</div>
                <div class="time-sub">₹${s.price}</div>
                <div class="status ${s.status}">${statusText}</div>
              </button>`;
    }).join("");

    card.innerHTML = `<div class="movie-title">${movie.title}</div>
                      <div class="movie-meta">${movie.language}</div>
                      <div class="showtimes">${showsHTML}</div>`;

    movieListArea.appendChild(card);
  });

  bindShowtimeClick();
  applyFilters();
}

// -------------------- SHOWTIME CLICK --------------------
function bindShowtimeClick() {
  document.querySelectorAll(".time-btn").forEach(btn => {
    btn.onclick = () => {
      const movieTitle = btn.closest(".movie-card").querySelector(".movie-title").textContent;
      const dateKey = document.querySelector(".date-chip.active").dataset.key;
      const theaterName = theaterData[theaterKey].name;
      const time = btn.dataset.time;
      const price = btn.dataset.price;

      window.location.href = `seatbooking.html?theater=${encodeURIComponent(theaterName)}&movie=${encodeURIComponent(movieTitle)}&date=${encodeURIComponent(dateKey)}&time=${encodeURIComponent(time)}&price=${encodeURIComponent(price)}`;
    };
  });
}

// -------------------- TOAST --------------------
const toastEl = document.getElementById("toast");
let toastTimer = null;
function showToast(msg) {
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2000);
}

// -------------------- FILTERS --------------------
function applyFilters() {
  const pVal = priceFilter.value;
  const tVal = timeFilter.value;

  document.querySelectorAll(".time-btn").forEach(btn => {
    const price = parseInt(btn.dataset.price, 10);
    const [hm, mer] = btn.dataset.time.split(" ");
    let hr = parseInt(hm.split(":")[0], 10);
    if (mer === "PM" && hr !== 12) hr += 12;
    if (mer === "AM" && hr === 12) hr = 0;

    let priceOK = pVal === "all" || (price >= +pVal.split("-")[0] && price <= +pVal.split("-")[1]);
    let timeOK = true;
    if (tVal === "morning") timeOK = hr >= 5 && hr < 12;
    if (tVal === "afternoon") timeOK = hr >= 12 && hr < 16;
    if (tVal === "evening") timeOK = hr >= 16 && hr < 20;
    if (tVal === "night") timeOK = hr >= 20 && hr < 24;

    btn.classList.toggle("hidden", !(priceOK && timeOK));
  });

  document.querySelectorAll(".movie-card").forEach(card => {
    card.style.display = card.querySelectorAll(".time-btn:not(.hidden)").length ? "" : "none";
  });
}

// -------------------- INITIAL SETUP --------------------
if (theaterData[theaterKey]) {
  document.querySelector(".theater-name div").textContent = theaterData[theaterKey].name;
  document.querySelector(".theater-address").innerHTML =
    `📍 ${theaterData[theaterKey].address} — <span class="distance">${theaterData[theaterKey].distance}</span>`;
}

// Date chip clicks
document.querySelectorAll(".date-chip").forEach(chip => {
  chip.onclick = () => {
    document.querySelectorAll(".date-chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    renderFor(chip.dataset.key, theaterKey);
  };
});

// Filter events
priceFilter.onchange = applyFilters;
timeFilter.onchange = applyFilters;

// -------------------- START --------------------
initMovieData();
