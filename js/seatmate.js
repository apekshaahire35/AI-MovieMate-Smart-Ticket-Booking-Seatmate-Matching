/* =======================
   Global State
======================= */
let currentStep = 1;
let userData = {
    ageRange: "",
    gender: "",
    personality: [],
    interests: [],
    shareSnacks: false,
    location: "",
    movieTypes: [],
    movie: "",
    theater: "",
    showtime: "",
    date: "",
    selectedSeats: [],
    price: ""
};

/* =======================
   Sample Users
======================= */
const users = [
    { name: "Anaya", age: "18-24", gender: "Female", personality: ["Outgoing"], interests: ["Music", "Travel"], movies: ["Action", "Comedy"], location: "Mumbai", compat: 92 },
    { name: "Aryan", age: "25-34", gender: "Male", personality: ["Funny"], interests: ["Gaming", "Sports"], movies: ["Horror", "Thriller"], location: "Delhi", compat: 88 },
    { name: "Aisha", age: "18-24", gender: "Female", personality: ["Quiet"], interests: ["Books", "Art"], movies: ["Romance", "Drama"], location: "Mumbai", compat: 80 },
    { name: "Aditya", age: "25-34", gender: "Male", personality: ["Serious"], interests: ["Travel", "Reading"], movies: ["Action", "Thriller"], location: "Bangalore", compat: 85 },
    { name: "Amira", age: "18-24", gender: "Female", personality: ["Chill"], interests: ["Music", "Gaming"], movies: ["Comedy", "Romance"], location: "Mumbai", compat: 90 },
    { name: "Aarav", age: "25-34", gender: "Male", personality: ["Adventurous"], interests: ["Sports", "Travel"], movies: ["Action", "Adventure"], location: "Delhi", compat: 87 },
    { name: "Anika", age: "18-24", gender: "Female", personality: ["Funny"], interests: ["Books", "Music"], movies: ["Comedy", "Romance"], location: "Bangalore", compat: 89 },
    { name: "Arjun", age: "25-34", gender: "Male", personality: ["Quiet"], interests: ["Gaming", "Travel"], movies: ["Horror", "Action"], location: "Mumbai", compat: 83 },
    { name: "Ayesha", age: "18-24", gender: "Female", personality: ["Outgoing"], interests: ["Art", "Sports"], movies: ["Drama", "Romance"], location: "Delhi", compat: 91 },
    { name: "Ansh", age: "25-34", gender: "Male", personality: ["Chill"], interests: ["Music", "Books"], movies: ["Comedy", "Thriller"], location: "Bangalore", compat: 86 },
    { name: "Alina", age: "18-24", gender: "Female", personality: ["Adventurous"], interests: ["Travel", "Sports"], movies: ["Adventure", "Action"], location: "Mumbai", compat: 92 },
    { name: "Amit", age: "25-34", gender: "Male", personality: ["Funny"], interests: ["Gaming", "Music"], movies: ["Comedy", "Horror"], location: "Delhi", compat: 84 },
    { name: "Avni", age: "18-24", gender: "Female", personality: ["Serious"], interests: ["Books", "Art"], movies: ["Drama", "Romance"], location: "Bangalore", compat: 88 },
    { name: "Akash", age: "25-34", gender: "Male", personality: ["Outgoing"], interests: ["Travel", "Sports"], movies: ["Action", "Adventure"], location: "Mumbai", compat: 90 },
    { name: "Anvi", age: "18-24", gender: "Female", personality: ["Chill"], interests: ["Music", "Gaming"], movies: ["Comedy", "Romance"], location: "Delhi", compat: 87 },
    { name: "Arya", age: "25-34", gender: "Male", personality: ["Adventurous"], interests: ["Sports", "Travel"], movies: ["Action", "Thriller"], location: "Bangalore", compat: 89 },
    { name: "Aahana", age: "18-24", gender: "Female", personality: ["Funny"], interests: ["Books", "Music"], movies: ["Comedy", "Drama"], location: "Mumbai", compat: 85 },
    { name: "Arnav", age: "25-34", gender: "Male", personality: ["Quiet"], interests: ["Gaming", "Travel"], movies: ["Horror", "Action"], location: "Delhi", compat: 88 },
    { name: "Avika", age: "18-24", gender: "Female", personality: ["Outgoing"], interests: ["Art", "Sports"], movies: ["Romance", "Drama"], location: "Bangalore", compat: 90 },
    { name: "Aniket", age: "25-34", gender: "Male", personality: ["Chill"], interests: ["Music", "Books"], movies: ["Comedy", "Thriller"], location: "Mumbai", compat: 86 }
];

/* =======================
   Restore State
======================= */
const urlParams = new URLSearchParams(window.location.search);
const theaterParam = urlParams.get('theater');
const movieParam = urlParams.get('movie');
const timeParam = urlParams.get('time');

const savedState = JSON.parse(localStorage.getItem('movieBookingState') || '{}');
const showKey = `${theaterParam}|${movieParam}|${timeParam}`;
if (savedState[showKey]) {
    const state = savedState[showKey];
    userData = { ...userData, ...state };
}

/* =======================
   Step Navigation
======================= */
const stepsNav = document.querySelectorAll('.progress .step');
stepsNav.forEach(s => s.addEventListener('click', () => goStep(parseInt(s.dataset.step))));

function goStep(step) {
    document.getElementById('step-' + currentStep).style.display = 'none';
    stepsNav[currentStep - 1].classList.remove('active');
    currentStep = step;
    document.getElementById('step-' + currentStep).style.display = 'block';
    stepsNav[currentStep - 1].classList.add('active');
}

/* =======================
   Next / Prev Buttons
======================= */
document.getElementById('s1_next').addEventListener('click', () => {
    const age = document.getElementById('ageRange').value;
    const gender = document.getElementById('gender').value;
    if (!age || !gender) { alert("Select age and gender"); return; }
    userData.ageRange = age;
    userData.gender = gender;
    userData.personality = selectedPersonality();
    userData.interests = selectedInterests();
    userData.shareSnacks = document.getElementById('shareSnacks').checked;
    userData.location = document.getElementById('locationInput').value;
    goStep(2);
});

document.getElementById('s2_prev').addEventListener('click', () => goStep(1));
document.getElementById('s2_next').addEventListener('click', () => {
    userData.movieTypes = selectedMovieTypes();
    if (userData.movieTypes.length > 0) userData.movie = userData.movieTypes[0];
    generateMatches();
    goStep(3);
});

/* =======================
   Chip Selection
======================= */
function selectedPersonality() {
    return Array.from(document.querySelectorAll('#personalityGrid .chip.selected')).map(c => c.dataset.value);
}
function selectedInterests() {
    return Array.from(document.querySelectorAll('#interestGrid .chip.selected')).map(c => c.dataset.value);
}
function selectedMovieTypes() {
    return Array.from(document.querySelectorAll('#movieTypes .chip.selected')).map(c => c.dataset.value);
}
document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => chip.classList.toggle('selected'));
});

/* =======================
   Matches & Chat
======================= */
function generateMatches() {
    const container = document.getElementById('matchesContainer');
    container.innerHTML = "";
    const filtered = users.filter(u => userData.movieTypes.some(m => u.movies.includes(m))).slice(0, 6);

    if (!filtered.length) {
        container.innerHTML = "<p style='text-align:center;color:var(--muted)'>No matches found</p>";
        return;
    }

    filtered.forEach(u => {
        const card = document.createElement('div');
        card.className = 'match-card';
        card.innerHTML = `
            <div class="match-name">${u.name}</div>
            <div class="match-meta">${u.age} | ${u.location}</div>
            <div class="compat"><div class="bar"><div class="bar-fill" style="width:0%"></div></div> ${u.compat}%</div>
            <div>${u.interests.map(i => '<span class="match-chip">' + i + '</span>').join('')}</div>
            <div class="match-actions">
                <button class="invite-btn">Invite</button>
                <button class="message-btn">Message</button>
            </div>
        `;
        container.appendChild(card);
        animateBar(card.querySelector('.bar-fill'), u.compat);

        const inviteBtn = card.querySelector('.invite-btn');
        const msgBtn = card.querySelector('.message-btn');

        inviteBtn.addEventListener('click', () => {
            inviteBtn.textContent = "Invitation Sent 😊";
            inviteBtn.disabled = true;
            setTimeout(() => {
                inviteBtn.textContent = "Invitation Accepted ✅";
                openChat(u.name, true);
            }, 1500);
        });

        msgBtn.addEventListener('click', () => {
            if (!inviteBtn.disabled) { alert("Send invitation first"); return; }
            openChat(u.name, false);
        });
    });
}

/* =======================
   Bar Animation
======================= */
function animateBar(bar, percent) {
    let w = 0;
    const interval = setInterval(() => {
        if (w >= percent) { clearInterval(interval); return; }
        w++; bar.style.width = w + "%";
    }, 12);
}

/* =======================
   Chatbox
======================= */
function openChat(name, showGreeting = true) {
    const box = document.getElementById('chatBox');
    box.style.display = 'flex';
    document.getElementById('chatWith').textContent = name;
    const messages = document.getElementById('chatMessages');
    messages.innerHTML = "";

    if (showGreeting) {
        const aiMessages = [
            `Hi ${name}! Excited to watch a movie together? 🎬`,
            "I usually enjoy action and comedy films. How about you?",
            "By the way, I love snacks during movies! 🍿"
        ];
        aiMessages.forEach((msg, idx) => {
            setTimeout(() => { messages.innerHTML += `<div>${name}: ${msg}</div>`; messages.scrollTop = messages.scrollHeight; }, 1000 * (idx + 1));
        });
    }
}
document.getElementById('chatClose').addEventListener('click', () => {
    document.getElementById('chatBox').style.display = 'none';
});
document.getElementById('chatSend').addEventListener('click', () => {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    if (!text) return;
    const messages = document.getElementById('chatMessages');
    const userName = document.getElementById('chatWith').textContent;
    messages.innerHTML += `<div>You: ${text}</div>`;
    messages.scrollTop = messages.scrollHeight;
    input.value = "";
    setTimeout(() => {
        const aiReply = generateAIReply(text);
        messages.innerHTML += `<div>${userName}: ${aiReply}</div>`;
        messages.scrollTop = messages.scrollHeight;
    }, 800);
});
function generateAIReply(userText) {
    const msg = userText.toLowerCase();
    if (msg.includes("action") || msg.includes("adventure")) return "Oh, I love action movies too! 😎";
    if (msg.includes("comedy") || msg.includes("funny")) return "Haha, me too! I enjoy a good laugh 😂";
    if (msg.includes("romance")) return "Aww, romance movies are so heartwarming ❤️";
    if (msg.includes("snack") || msg.includes("popcorn")) return "Yay! Snacks are a must during movies! 🍿";
    return "Sounds interesting! Tell me more 😄";
}

/* =======================
   Theater Selection
======================= */
const theaterLinks = document.querySelectorAll('.theater-link');
theaterLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const theaterName = link.dataset.theater;

        const savedState = JSON.parse(localStorage.getItem('movieBookingState') || '{}');
        const showtime = userData.showtime || '07:30 PM';
        const showKey = `${theaterName}|${userData.movie || 'Default Movie'}|${showtime}`;

        const updatedState = {
            theater: theaterName,
            movie: userData.movie || 'Default Movie',
            showtime: showtime,
            selectedSeats: savedState[showKey]?.selectedSeats || [],
            date: savedState[showKey]?.date || '',
            price: savedState[showKey]?.price || ''
        };

        savedState[showKey] = updatedState;
        localStorage.setItem('movieBookingState', JSON.stringify(savedState));
        userData.theater = theaterName;
        alert(`${theaterName} selected! Now click "Go to Booking"`);
    });
});

/* =======================
   Go to Booking
======================= */
// document.getElementById('goToBookingBtn').addEventListener('click', () => {
//     const savedState = JSON.parse(localStorage.getItem('movieBookingState') || '{}');
//     const showKey = `${userData.theater}|${userData.movie}|${userData.showtime}`;
//     const showState = savedState[showKey] || {};

//     const params = new URLSearchParams({
//         theater: showState.theater || '',
//         movie: showState.movie || '',
//         date: showState.date || '',
//         time: showState.showtime || '',
//         price: showState.price || ''
//     });
//     window.location.href = `seatbooking.html?${params.toString()}`;
// });

document.getElementById('goToBookingBtn').addEventListener('click', () => {
    history.back();
});


/* =======================
   Find Match Again
======================= */
document.getElementById('findAgainBtn').addEventListener('click', () => {
    userData = { ageRange:"", gender:"", personality:[], interests:[], shareSnacks:false, location:"", movieTypes:[], movie:"" };
    document.querySelectorAll('.chip.selected').forEach(c => c.classList.remove('selected'));
    document.getElementById('ageRange').value = "";
    document.getElementById('gender').value = "";
    document.getElementById('shareSnacks').checked = false;
    document.getElementById('locationInput').value = "";
    document.getElementById('chatBox').style.display = 'none';
    goStep(1);
});
