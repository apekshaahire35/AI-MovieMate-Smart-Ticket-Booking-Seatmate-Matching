const heroSection = document.querySelector(".hero");
const heroTitle = document.getElementById("heroTitle");
const heroDesc = document.getElementById("heroDesc");
const heroGenres = document.getElementById("heroGenres");
const prevBtn = document.querySelector(".arrow.left");
const nextBtn = document.querySelector(".arrow.right");
const watchTrailerBtn = document.querySelector(".btn-primary");

const movies = [
  {
    title: "ALICE IN BORDERLAND S3",
    desc: "In a twisted survival game, Arisu and his friends must face even deadlier challenges as they struggle to uncover the mysteries of Borderland.",
    genres: ["Action", "Adventure", "Drama", "Sci-Fi"],
    bg: "../img/img2.jpg"
  },
  {
    title: "FROM",
  desc: "A group of people find themselves trapped in a mysterious town where they are forced to face the terrifying creatures that emerge after dark.",
  genres: ["Horror", "Mystery", "Thriller"],
  bg: "../img/fromhero.jpg"
  },
  {
    title: "STRANGER THINGS",
    desc: "A group of kids in Hawkins uncover a dark secret when a young girl with powers appears, leading to supernatural mysteries and government experiments.",
    genres: ["Mystery", "Thriller", "Fantasy"],
    bg: "../img/strangerhero.png"
  },
  {
    title: "MONEY HEIST",
    desc: "A criminal mastermind recruits eight people with unique skills to carry out the biggest heist in history: robbing the Royal Mint of Spain.",
    genres: ["Crime", "Drama", "Thriller"],
    bg: "../img/moneyheist.jpg"
  },
  {
    title: "HARRY POTTER ",
    desc: "The magical journey of a young boy who discovers he is a wizard and faces dark forces at Hogwarts School of Witchcraft and Wizardry.",
    genres: ["Fantasy", "Adventure", "Family"],
    bg: "../img/harryhero1.jpg"
  }
];

let currentIndex = 0;
let autoSlide;
// Function to update hero section
function updateHero() {
  heroSection.classList.add("fade");
  setTimeout(() => {
    const movie = movies[currentIndex];
    heroSection.style.background = `url('${movie.bg}') no-repeat center center/cover`;
    heroTitle.textContent = movie.title;
    heroDesc.textContent = movie.desc;
    heroGenres.innerHTML = "";
    movie.genres.forEach(g => {
      const span = document.createElement("span");
      span.textContent = g;
      heroGenres.appendChild(span);
    });

    heroSection.classList.remove("fade");
  }, 500);
}
// Next movie
function nextMovie() {
  currentIndex = (currentIndex + 1) % movies.length;
  updateHero();
}
// Previous movie
function prevMovie() {
  currentIndex = (currentIndex - 1 + movies.length) % movies.length;
  updateHero();
}

// Auto slideshow
function startAutoSlide() {
  autoSlide = setInterval(nextMovie, 3000);
}

// Pause when hovering arrows
function stopAutoSlide() {
  clearInterval(autoSlide);
}

// Event listeners
nextBtn.addEventListener("click", () => {
  nextMovie();
  stopAutoSlide();
  startAutoSlide();
});

prevBtn.addEventListener("click", () => {
  prevMovie();
  stopAutoSlide();
  startAutoSlide();
});

// Init
updateHero();
startAutoSlide();

openBtns.forEach(btn => {
  btn.addEventListener("click", e => {
    e.preventDefault();
    const targetId = btn.getAttribute("data-modal");
    document.getElementById(targetId).style.display = "flex";
  });
});

// Close modal
// Open & close modals
