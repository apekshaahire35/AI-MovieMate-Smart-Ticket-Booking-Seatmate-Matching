const form = document.getElementById("loginForm");

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const email = form.email.value;
  const password = form.password.value;

  try {
    const response = await fetch("http://127.0.0.1:5001/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const result = await response.json();

    if (result.success) {
      // ✅ Redirect if login successful
      window.location.href = "../html/homepage.html";
    } else {
      // ❌ SweetAlert if not found
      Swal.fire({
        icon: "error",
        title: "No User Found",
        text: result.message || "Please check your email or password!"
      });
    }
  } catch (err) {
    console.error("Error:", err);
    Swal.fire({
      icon: "error",
      title: "Server Error",
      text: "Could not connect to backend."
    });
  }
});
