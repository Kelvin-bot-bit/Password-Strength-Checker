const SCORE_LABELS = ["Very Weak", "Weak", "Moderate", "Strong", "Very Strong"];
const SCORE_COLORS = [
  "var(--score-0)",
  "var(--score-1)",
  "var(--score-2)",
  "var(--score-3)",
  "var(--score-4)",
];

const input = document.getElementById("password-input");
const toggleBtn = document.getElementById("toggle-vis");
const themeBtn = document.getElementById("theme-toggle"); // New theme toggle button

const strengthLabel = document.getElementById("strength-label");
const bars = document.querySelectorAll(".meter-bar");

const scoreVal = document.getElementById("stat-score");
const crackVal = document.getElementById("stat-crack");
const entropyVal = document.getElementById("stat-entropy");
const guessesVal = document.getElementById("stat-guesses");

const entropyFill = document.getElementById("entropy-fill");
const entropyBits = document.getElementById("entropy-val");

const suggestionList = document.getElementById("suggestion-list");
const warningList = document.getElementById("warning-list");

const warningSection = document.getElementById("warning-section");
const emptyState = document.getElementById("empty-state");

const checks = {
  length: document.getElementById("chk-length"),
  upper: document.getElementById("chk-upper"),
  lower: document.getElementById("chk-lower"),
  number: document.getElementById("chk-number"),
  special: document.getElementById("chk-special"),
  nodict: document.getElementById("chk-nodict"),
};

// Toggle password visibility
toggleBtn.addEventListener("click", () => {
  if (input.type === "password") {
    input.type = "text";
    toggleBtn.textContent = "🙈";
  } else {
    input.type = "password";
    toggleBtn.textContent = "👁";
  }
});

// Theme toggle
themeBtn.addEventListener("click", () => {
  const html = document.documentElement;
  const currentTheme = html.getAttribute("data-theme");
  if (currentTheme === "light") {
    html.setAttribute("data-theme", "dark");
    themeBtn.textContent = "🌙";
    localStorage.setItem("theme", "dark");
  } else {
    html.setAttribute("data-theme", "light");
    themeBtn.textContent = "☀️";
    localStorage.setItem("theme", "light");
  }
});

// Load saved theme
const savedTheme = localStorage.getItem("theme") || "dark";
document.documentElement.setAttribute("data-theme", savedTheme);
themeBtn.textContent = savedTheme === "light" ? "☀️" : "🌙";

// Entropy calculation
function calculateEntropy(password) {
  let charset = 0;
  if (/[a-z]/.test(password)) charset += 26;
  if (/[A-Z]/.test(password)) charset += 26;
  if (/[0-9]/.test(password)) charset += 10;
  if (/[^a-zA-Z0-9]/.test(password)) charset += 32;
  if (charset === 0) return 0;
  return password.length * Math.log2(charset);
}

// Update requirement checks
function updateChecks(password, result) {
  toggleCheck(checks.length, password.length >= 12);
  toggleCheck(checks.upper, /[A-Z]/.test(password));
  toggleCheck(checks.lower, /[a-z]/.test(password));
  toggleCheck(checks.number, /[0-9]/.test(password));
  toggleCheck(checks.special, /[^A-Za-z0-9]/.test(password));

  let dict = true;
  if (result.feedback.warning && result.feedback.warning.includes("dictionary"))
    dict = false;
  toggleCheck(checks.nodict, dict);
}

function toggleCheck(element, state) {
  element.classList.toggle("active", state);
}

// Update strength meter
function updateMeter(score) {
  strengthLabel.textContent = SCORE_LABELS[score];
  strengthLabel.style.color = SCORE_COLORS[score];
  bars.forEach((bar, index) => {
    bar.style.background =
      index <= score ? SCORE_COLORS[score] : "var(--border)";
  });
}

// Update statistics
function updateStats(result, password) {
  scoreVal.textContent = result.score;
  crackVal.textContent =
    result.crack_times_display.offline_slow_hashing_1e4_per_second;
  guessesVal.textContent = Math.log10(result.guesses).toFixed(2);

  const entropy = calculateEntropy(password);
  entropyVal.textContent = entropy.toFixed(1) + " bits";
  entropyBits.textContent = entropy.toFixed(1) + " bits";

  const percent = Math.min((entropy / 120) * 100, 100);
  entropyFill.style.width = percent + "%";
}

// Update feedback messages
function updateFeedback(result) {
  suggestionList.innerHTML = "";
  warningList.innerHTML = "";

  if (result.feedback.warning) {
    warningSection.style.display = "block";
    const li = document.createElement("li");
    li.textContent = result.feedback.warning;
    warningList.appendChild(li);
  } else {
    warningSection.style.display = "none";
  }

  result.feedback.suggestions.forEach((s) => {
    const li = document.createElement("li");
    li.textContent = s;
    suggestionList.appendChild(li);
  });
}

// Analyze password input
function analyzePassword(password) {
  if (!password) {
    emptyState.style.display = "block";
    strengthLabel.textContent = "—";
    bars.forEach((b) => (b.style.background = "var(--border)"));
    scoreVal.textContent =
      crackVal.textContent =
      entropyVal.textContent =
      guessesVal.textContent =
        "—";
    entropyFill.style.width = "0%";
    suggestionList.innerHTML = "";
    warningList.innerHTML = "";
    return;
  }

  emptyState.style.display = "none";
  const result = zxcvbn(password);
  updateMeter(result.score);
  updateStats(result, password);
  updateFeedback(result);
  updateChecks(password, result);
}

// Event listener
input.addEventListener("input", () => analyzePassword(input.value));
