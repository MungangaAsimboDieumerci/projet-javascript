const themeToggleBtn = document.getElementById("themeToggleBtn");
const sunIcon = document.getElementById("sunIcon");
const moonIcon = document.getElementById("moonIcon");
const root = document.documentElement;

const STORAGE_KEY = "theme";

function setTheme(theme) {
  const isDark = theme === "dark";

  root.setAttribute("data-theme", theme);
  document.body.classList.toggle("dark-mode", isDark);

  if (sunIcon && moonIcon) {
    sunIcon.style.display = isDark ? "inline-flex" : "none";
    moonIcon.style.display = isDark ? "none" : "inline-flex";
  }

  localStorage.setItem(STORAGE_KEY, theme);
}

const savedTheme = localStorage.getItem(STORAGE_KEY);
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
setTheme(savedTheme || (prefersDark ? "dark" : "light"));

themeToggleBtn?.addEventListener("click", () => {
  const isDark = root.getAttribute("data-theme") === "dark";
  setTheme(isDark ? "light" : "dark");
});