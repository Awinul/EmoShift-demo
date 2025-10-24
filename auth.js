<script>
// ====== Simple client-side auth (localStorage) ======
const VALID_EMAIL = "awinulhoque@gmail.com";
const VALID_PASS  = "1234";
const LS_KEY = "emoshift_user";

function prettifyNameFromEmail(email) {
  try {
    const base = (email || "").split("@")[0].replace(/[._-]+/g, " ");
    return base ? base[0].toUpperCase() + base.slice(1) : "User";
  } catch { return "User"; }
}

function isLoggedIn() {
  try { return !!JSON.parse(localStorage.getItem(LS_KEY)); } catch { return false; }
}
function getUser() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || null; } catch { return null; }
}
function setUser(u) { localStorage.setItem(LS_KEY, JSON.stringify(u)); }
function logout() { localStorage.removeItem(LS_KEY); }

async function loginWithEmailPassword(email, pass) {
  // Fixed credentials as requested
  if (email.trim().toLowerCase() === VALID_EMAIL && pass === VALID_PASS) {
    const existing = getUser();
    const user = {
      email: VALID_EMAIL,
      name: existing?.name || prettifyNameFromEmail(VALID_EMAIL),
      bio: existing?.bio || "",
      website: existing?.website || "",
      location: existing?.location || "",
      createdAt: existing?.createdAt || Date.now()
    };
    setUser(user);
    return { ok: true, user };
  }
  return { ok: false, error: "Invalid email or password." };
}

function requireAuth(redirectTo = "account.html") {
  if (!isLoggedIn()) window.location.href = redirectTo;
}

function initialsFromName(name, email) {
  const source = (name || "").trim() || (email || "").split("@")[0];
  const parts = source.split(/\s+/).slice(0,2);
  return parts.map(s => s[0]?.toUpperCase() || "").join("") || "U";
}

// Expose helpers for pages
window.Auth = {
  isLoggedIn, getUser, setUser, logout,
  loginWithEmailPassword, requireAuth, initialsFromName
};
</script>
