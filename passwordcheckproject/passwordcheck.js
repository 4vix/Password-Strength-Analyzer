const passwordInput = document.getElementById("passwordInput");
const toggleVisibility = document.getElementById("toggleVisibility");
const copyBtn = document.getElementById("copyBtn");
const generateBtn = document.getElementById("generateBtn");
const meterBar = document.getElementById("meterBar");
const strengthLabel = document.getElementById("strengthLabel");
const entropyLabel = document.getElementById("entropyLabel");
const crackTimeLabel = document.getElementById("crackTimeLabel");
const warningMessage = document.getElementById("warningMessage");

const commonWeak = ["password", "123456", "qwerty", "admin", "letmein", "welcome"];

function calculateEntropy(pwd) {
  let pool = 0;
  if (/[a-z]/.test(pwd)) pool += 26;
  if (/[A-Z]/.test(pwd)) pool += 26;
  if (/[0-9]/.test(pwd)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pwd)) pool += 32;
  return pool === 0 ? 0 : Math.round(pwd.length * Math.log2(pool));
}

function formatCrackTime(entropy) {
  if (entropy === 0) return "Instant";
  // Assumes 100 billion (1e11) guesses/second
  const seconds = Math.pow(2, entropy) / 1e11;
  if (seconds < 1) return "Instant (< 1 second)";
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  const years = seconds / 31536000;
  return years > 1e9 ? "Centuries+" : `${Math.round(years).toLocaleString()} years`;
}

function updateUI() {
  const pwd = passwordInput.value;

  const checks = {
    "crit-length8": pwd.length >= 8,
    "crit-length12": pwd.length >= 12,
    "crit-upper": /[A-Z]/.test(pwd),
    "crit-lower": /[a-z]/.test(pwd),
    "crit-number": /[0-9]/.test(pwd),
    "crit-symbol": /[^A-Za-z0-9]/.test(pwd),
  };

  Object.entries(checks).forEach(([id, passed]) => {
    document.getElementById(id).classList.toggle("met", passed);
  });

  const entropy = calculateEntropy(pwd);
  const lowerPwd = pwd.toLowerCase();
  const hasWeakPattern =
    commonWeak.some((word) => lowerPwd.includes(word)) || /(.)\1{2,}/.test(pwd);

  if (pwd && hasWeakPattern) {
    warningMessage.hidden = false;
    warningMessage.textContent =
      "Warning: Contains a common password or repeated characters.";
  } else {
    warningMessage.hidden = true;
  }

  let tier = { label: "—", width: "0%", color: "transparent" };
  if (pwd.length > 0) {
    if (entropy < 35 || hasWeakPattern) {
      tier = { label: "Very Weak", width: "20%", color: "#f43f5e" };
    } else if (entropy < 50) {
      tier = { label: "Weak", width: "40%", color: "#f97316" };
    } else if (entropy < 65) {
      tier = { label: "Moderate", width: "60%", color: "#eab308" };
    } else if (entropy < 80) {
      tier = { label: "Strong", width: "80%", color: "#10b981" };
    } else {
      tier = { label: "Very Strong", width: "100%", color: "#06b6d4" };
    }
  }

  meterBar.style.width = tier.width;
  meterBar.style.backgroundColor = tier.color;
  strengthLabel.textContent = `Strength: ${tier.label}`;
  entropyLabel.textContent = `Entropy: ${entropy} bits`;
  crackTimeLabel.textContent = `Est. Crack Time: ${formatCrackTime(entropy)}`;
}

passwordInput.addEventListener("input", updateUI);

toggleVisibility.addEventListener("click", () => {
  passwordInput.type = passwordInput.type === "password" ? "text" : "password";
});

copyBtn.addEventListener("click", async () => {
  if (!passwordInput.value) return;
  await navigator.clipboard.writeText(passwordInput.value);
  copyBtn.textContent = "Copied!";
  setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
});

generateBtn.addEventListener("click", () => {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()-_=+";
  const array = new Uint32Array(16);
  window.crypto.getRandomValues(array);
  passwordInput.value = Array.from(array, (n) => chars[n % chars.length]).join("");
  passwordInput.type = "text";
  updateUI();
});