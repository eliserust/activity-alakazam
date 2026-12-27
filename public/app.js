const SPIN_MS = 7000; // change this to make spins longer or shorter

const PLACES = {
  sf: {
    tagline: "3 weeks, 2 towns, 1 Golden challenge",
    colors: ["#d9482b", "#fff1d6", "#2f7f93", "#f4a6a0", "#f2b33d", "#c9b6e4"],
    confetti: ["#d9482b", "#f2b33d", "#2f7f93", "#f4a6a0", "#c9b6e4"],
  },
  truckee: {
    tagline: "3 weeks, 2 towns, 1 Golden challenge",
    colors: ["#0e7490", "#e8f6ef", "#1f5c49", "#7fd6d0", "#f29e6d", "#b8c4d6"],
    confetti: ["#0e7490", "#1f5c49", "#7fd6d0", "#f29e6d", "#b8c4d6"],
  },
};

const $ = (id) => document.getElementById(id);
const wheel = $("wheel"), button = $("wheel-button"), pointer = $("pointer");
const toggles = [...document.querySelectorAll(".toggle button")];
let activities, place = "truckee", rotation = 0, spinning = false, items = [];

const point = (deg, r) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return `${r * Math.cos(rad)} ${r * Math.sin(rad)}`;
};
const isDark = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 < 150;
};
function el(tag, attrs, text) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text) node.textContent = text;
  wheel.appendChild(node);
}

function draw() {
  items = activities[place];
  wheel.replaceChildren();
  const step = 360 / items.length;
  const { colors } = PLACES[place];
  items.forEach((item, i) => {
    let color = colors[i % colors.length];
    // don't let the last slice match the first one next to it
    if (i === items.length - 1 && i % colors.length === 0) color = colors[1];
    el("path", { d: `M0 0 L${point(i * step, 200)} A200 200 0 0 1 ${point((i + 1) * step, 200)} Z`,
      fill: color, stroke: "#fff", "stroke-width": 3 });
    el("text", { transform: `rotate(${(i + 0.5) * step - 90})`, x: 190, y: 4,
      "text-anchor": "end", fill: isDark(color) ? "#fff" : "#3a2036" }, item.label);
  });
  el("circle", { r: 204, fill: "none", stroke: "#fff", "stroke-width": 8 });
  rotation = 0;
  wheel.style.transform = "";
}

function reset() {
  $("result-title").textContent = "Spin! Da! Wheel!";
  $("result-note").textContent = "";
  $("result-points").textContent = "";
}

function spin() {
  if (spinning || !activities) return;
  spinning = true;
  [button, ...toggles].forEach((b) => (b.disabled = true));
  $("result").classList.remove("win");
  $("result-title").textContent = "Spinning…";
  $("result-note").textContent = "Drumroll, please.";
  $("result-points").textContent = "";

  // Pick the winner first, then animate the wheel so it stops there.
  const winner = Math.floor(Math.random() * items.length);
  const step = 360 / items.length;
  const landing = (winner + 0.15 + Math.random() * 0.7) * step;
  const start = rotation;
  const end = start + 360 * 7 + ((360 - landing - (start % 360) + 360) % 360);
  const began = performance.now();
  let lastSlice = -1;

  function frame(now) {
    const t = Math.min((now - began) / SPIN_MS, 1);
    rotation = start + (end - start) * (1 - Math.pow(1 - t, 4)); // ease out
    wheel.style.transform = `rotate(${rotation}deg)`;
    const slice = Math.floor(rotation / step);
    if (slice !== lastSlice) {
      lastSlice = slice;
      pointer.animate([{ transform: "rotate(-22deg)" }, { transform: "rotate(0)" }], 120);
    }
    if (t < 1) requestAnimationFrame(frame);
    else finish(items[winner]);
  }
  requestAnimationFrame(frame);
}

function finish(item) {
  spinning = false;
  [button, ...toggles].forEach((b) => (b.disabled = false));
  $("result-title").textContent = item.title;
  $("result-note").textContent = item.note;
  $("result-points").textContent = Number.isFinite(item.points) ? `+${item.points} points` : "";
  $("result").classList.add("win");
  $("result").scrollIntoView({ behavior: "smooth", block: "nearest" });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const bits = PLACES[place].confetti;
  for (let i = 0; i < 36; i++) {
    const c = document.createElement("span");
    c.className = "confetti";
    c.style.background = bits[i % bits.length];
    c.style.left = `${Math.random() * 95}vw`;
    c.style.animationDuration = `${2 + Math.random() * 2}s`;
    c.addEventListener("animationend", () => c.remove());
    document.body.appendChild(c);
  }
}

toggles.forEach((b) =>
  b.addEventListener("click", () => {
    place = b.dataset.place;
    document.body.dataset.place = place;
    toggles.forEach((t) => t.setAttribute("aria-pressed", t === b));
    $("tagline").textContent = PLACES[place].tagline;
    if (activities) draw();
    reset();
  })
);
button.addEventListener("click", spin);

fetch("activities.json")
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((data) => { activities = data; draw(); })
  .catch(() => {
    $("result-title").textContent = "Couldn't load activities";
    $("result-note").textContent = "Run python3 serve.py instead of opening the file directly.";
  });
