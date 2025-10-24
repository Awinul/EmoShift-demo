// --- Simple emotion keywords (Bangla + English)
const POSITIVE = ["ভালো","দারুণ","সুন্দর","ধন্যবাদ","thanks","thank","love","happy","nice","great","awesome","cool"];
const ANGER    = ["রাগ","খারাপ","বোকা","ধুর","hate","angry","idiot","stupid","mad","annoyed","worst"];

const countWords = (txt) => (txt.trim() ? txt.trim().split(/\s+/).length : 0);

function scoreText(text){
  const lower = text.toLowerCase();
  const pos = POSITIVE.reduce((n,w)=> n + (lower.includes(w) ? 1 : 0), 0);
  const ang = ANGER.reduce((n,w)=> n + (lower.includes(w) ? 1 : 0), 0);
  const wc  = countWords(text);
  const sentiment = Math.max(-1, Math.min(1, (pos - ang) / 5)); // -1..1
  return { sentiment, anger: ang, length: wc };
}

function behaviorChange(oldM, newM){
  const dSent = newM.sentiment - oldM.sentiment;
  const dAng  = Math.max(0, newM.anger - oldM.anger);
  const dLen  = (newM.length - oldM.length) / Math.max(10, oldM.length);
  const raw   = 0.45*Math.abs(dSent) + 0.35*Math.min(1, dAng/5) + 0.2*Math.min(1, Math.abs(dLen));
  return {
    score: Math.round(Math.min(100, raw*100)),
    dSent: dSent.toFixed(2),
    dAng,
    dLen: dLen.toFixed(2),
  };
}

function setBar(el, v){ el.style.width = `${Math.max(0, Math.min(1, v)) * 100}%`; }

function analyze(){
  const oldText = document.getElementById("oldText").value.trim();
  const newText = document.getElementById("recentText").value.trim();
  if(!oldText || !newText){
    alert("Please paste both old and recent text!");
    return;
  }

  const oldM = scoreText(oldText);
  const newM = scoreText(newText);
  const diff = behaviorChange(oldM, newM);

  // Update metrics
  document.getElementById("score").textContent = diff.score;
  setBar(document.getElementById("sentBar"), Math.abs(diff.dSent));
  setBar(document.getElementById("angerBar"), Math.min(1, diff.dAng/5));
  setBar(document.getElementById("lenBar"), Math.min(1, Math.abs(diff.dLen)));

  document.getElementById("sentVal").textContent  = diff.dSent;
  document.getElementById("angerVal").textContent = `+${diff.dAng}`;
  document.getElementById("lenVal").textContent   = diff.dLen;

  // Highlights
  const hl = document.getElementById("highlightsList");
  hl.innerHTML = "";
  const notes = [];
  if(Math.abs(diff.dSent) > 0.05) notes.push(`Sentiment shifted ${diff.dSent > 0 ? "positive" : "negative"}.`);
  if(diff.dAng > 0)               notes.push(`Anger-related words increased (${diff.dAng}).`);
  if(Math.abs(diff.dLen) > 0.1)   notes.push(`Message length changed by ${(diff.dLen*100).toFixed(0)}%.`);
  if(notes.length === 0)          notes.push("No major change detected in this quick demo.");
  notes.forEach(t => { const li = document.createElement("li"); li.textContent = t; hl.appendChild(li); });

  document.getElementById("results").classList.remove("hidden");
}

// Simple local "community" posts (in-memory only)
function addCommunityPost(handle, message){
  const grid = document.getElementById("communityGrid");
  const card = document.createElement("article");
  card.className = "member-card";
  card.innerHTML = `
    <img src="logo.png" alt="">
    <div class="info">
      <h4>${handle || "@anon"}</h4>
      <p>${message}</p>
    </div>`;
  grid.prepend(card);
}

document.getElementById("analyzeBtn").addEventListener("click", analyze);
document.getElementById("year").textContent = new Date().getFullYear();

// Handle community form
document.getElementById("shoutForm").addEventListener("submit", (e)=>{
  e.preventDefault();
  const h = document.getElementById("handle");
  const m = document.getElementById("message");
  if(m.value.trim()){
    addCommunityPost(h.value.trim() || "@guest", m.value.trim());
    m.value = "";
  }
});
