// // --------------------
// // THEATER LIST
// // --------------------
// const theaters = [
//   "PVR Cinemas", "INOX", "Cinepolis", "Carnival Cinemas", "Miraj Cinemas",
//   "CityPride", "Movietime", "Wave Cinemas", "Plaza Cinema", "Regal Cinemas",
//   "M2K Cinemas", "Ritz Cinemas", "Star Cinema", "Maxus Cinemas", "Fun Cinemas",
//   "Alankar Theater", "Rajhans Cinemas", "Galaxy Theater", "Grand Cinemas", "Sunshine Cinemas"
// ];

// // --------------------
// // DOM ELEMENTS
// // --------------------
// const list = document.getElementById("theater-list");
// const searchInput = document.getElementById("search");
// const popup = document.getElementById("popup");
// const popupText = document.getElementById("popupText");
// const closePopup = document.getElementById("closePopup");

// // --------------------
// // RENDER THEATER LIST
// // --------------------
// function renderList(filter = "") {
//   // Clear existing list
//   list.innerHTML = "";

//   theaters
//     .filter(name => name.toLowerCase().includes(filter.toLowerCase()))
//     .forEach((name, index) => {
//       const li = document.createElement("li");
//       li.textContent = name;

//       // --------------------
//       // CLICKABLE FIRST 5 THEATERS
//       // --------------------
//       if (index < 5) {
//         li.addEventListener("click", () => {
//           window.location.href = `showtimes.html?theater=${encodeURIComponent(name)}`;
//         });
//       } else {
//         li.style.opacity = "0.6";
//         li.style.cursor = "default";
//       }

//       // --------------------
//       // LOCATION ICON & POPUP
//       // --------------------
//       const locIcon = document.createElement("span");
//       locIcon.textContent = "📍";
//       locIcon.classList.add("loc-icon");
//       locIcon.setAttribute("data-info", `${name} address or info here`);
//       locIcon.style.marginLeft = "10px";
//       locIcon.style.cursor = "pointer";

//       locIcon.addEventListener("click", () => {
//         popupText.textContent = locIcon.getAttribute("data-info");
//         popup.style.display = "flex";
//       });

//       li.appendChild(locIcon);
//       list.appendChild(li);
//     });
// }

// // --------------------
// // INITIAL RENDER
// // --------------------
// renderList();

// // --------------------
// // SEARCH FILTER
// // --------------------
// searchInput.addEventListener("input", (e) => {
//   renderList(e.target.value);
// });

// // --------------------
// // POPUP HANDLERS
// // --------------------
// // Close on X click
// closePopup.addEventListener("click", () => {
//   popup.style.display = "none";
// });

// // Close on outside click
// window.addEventListener("click", (e) => {
//   if (e.target === popup) {
//     popup.style.display = "none";
//   }
// });


// --------------------
// DOM ELEMENTS
// --------------------
const list = document.getElementById("theater-list");
const searchInput = document.getElementById("search");
const popup = document.getElementById("popup");
const popupText = document.getElementById("popupText");
const closePopup = document.getElementById("closePopup");
let theaters = []; // Will store theaters fetched from backend
// --------------------
// FETCH THEATERS FROM BACKEND
// --------------------
async function fetchTheaters() {
  try {
    const res = await fetch("http://localhost:5004/api/theaters"); // Make sure port matches backend
    theaters = await res.json();
    renderList(); // Initial render after fetching
  } catch (err) {
    console.error("Error fetching theaters:", err);
    list.innerHTML = "<li>Unable to load theaters.</li>";
  }
}
// --------------------
// RENDER THEATER LIST
// --------------------
function renderList(filter = "") {
  list.innerHTML = "";

  theaters
    .filter(t => t.name.toLowerCase().includes(filter.toLowerCase()))
    .forEach((t, index) => {
      const li = document.createElement("li");
      li.textContent = t.name;

      // --------------------
      // CLICKABLE THEATERS
      // --------------------
      li.addEventListener("click", () => {
        window.location.href = `showtimes.html?theater=${encodeURIComponent(t.name)}`;
      });

      // --------------------
      // LOCATION ICON & POPUP
      // --------------------
      const locIcon = document.createElement("span");
      locIcon.textContent = "📍";
      locIcon.classList.add("loc-icon");
      locIcon.setAttribute(
        "data-info",
        `${t.name} — ${t.location || "Location not provided"} — ${t.distance || "Distance N/A"}`
      );
      locIcon.style.marginLeft = "10px";
      locIcon.style.cursor = "pointer";

      locIcon.addEventListener("click", e => {
        e.stopPropagation(); // Prevent triggering li click
        popupText.textContent = locIcon.getAttribute("data-info");
        popup.style.display = "flex";
      });

      li.appendChild(locIcon);
      list.appendChild(li);
    });
}
// SEARCH FILTER
searchInput.addEventListener("input", (e) => {
  renderList(e.target.value);
});
// POPUP HANDLERS
closePopup.addEventListener("click", () => {
  popup.style.display = "none";
});
window.addEventListener("click", (e) => {
  if (e.target === popup) {
    popup.style.display = "none";
  }
});
// INITIALIZE
fetchTheaters();
