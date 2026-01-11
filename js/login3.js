document.getElementById("loginForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const response = await fetch("http://localhost:5000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
    });

    const result = await response.json();

    if (result.success) {
        window.location.href = "../html/homepage.html"; // ✅ Redirect to homepage
    } else {
        document.getElementById("errorMsg").innerText = "Invalid user or no user found!";
    }
});
