// Typing effect for tagline (no cursor)
document.addEventListener("DOMContentLoaded", () => {
  const typingText = document.querySelector(".typing-text");
  const text = typingText.textContent.trim();
  typingText.textContent = "";
  let i = 0;
  function typeWriter() {
    if (i < text.length) {
      typingText.textContent += text.charAt(i);
      i++;
      setTimeout(typeWriter, 50); // typing speed
    }
  }
  typeWriter();
});
// Ripple effect
document.querySelectorAll(".ripple").forEach(button => {
  button.addEventListener("click", function (e) {
    const circle = document.createElement("span");
    const diameter = Math.max(this.clientWidth, this.clientHeight);
    const rect = this.getBoundingClientRect();
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${e.clientX - rect.left - diameter / 2}px`;
    circle.style.top = `${e.clientY - rect.top - diameter / 2}px`;
    circle.classList.add("ripple-effect");
    this.appendChild(circle);
    setTimeout(() => circle.remove(), 600);
  });
});
// Logo zoom effect
document.addEventListener("DOMContentLoaded", () => {
  const logo = document.querySelector(".logo-img");
  logo.classList.add("animate-logo");
  // Re-trigger animation on page switch
  window.addEventListener("beforeunload", () => {
    logo.style.animation = "none";
    logo.offsetHeight; // force reflow
    logo.style.animation = null;
  });
});
