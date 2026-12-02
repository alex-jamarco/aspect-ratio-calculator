const $ = (id) => document.getElementById(id);
const widthEl = $("width");
const heightEl = $("height");
const ratioEl = $("ratio");
const detailsEl = $("details");
const shapeEl = $("shape");
const shapeLabelEl = $("shapeLabel");
const newWidthEl = $("newWidth");
const newHeightEl = $("newHeight");

const STAGE_W = 320; // max shape box inside the visualizer
const STAGE_H = 230;

// Common ratios, used to suggest the closest "standard" one.
const COMMON = [
  [1, 1], [5, 4], [4, 3], [3, 2], [16, 10], [16, 9], [21, 9], [2, 1], [3, 1],
  [4, 5], [3, 4], [2, 3], [10, 16], [9, 16], [1, 2],
];

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

const fmt = (n) => String(Math.round(n * 100) / 100);

// Reduce w:h to the smallest whole numbers. Handles decimals (up to 4 places).
function simplify(w, h) {
  const scale = 10000;
  const a = Math.round(w * scale);
  const b = Math.round(h * scale);
  const d = gcd(a, b);
  return [a / d, b / d];
}

function closestCommon(w, h) {
  const r = w / h;
  let best = null;
  for (const [cw, ch] of COMMON) {
    const diff = Math.abs(cw / ch - r) / r;
    if (!best || diff < best.diff) best = { cw, ch, diff };
  }
  return best;
}

function update() {
  const w = parseFloat(widthEl.value);
  const h = parseFloat(heightEl.value);

  if (!(w > 0) || !(h > 0)) {
    ratioEl.textContent = "–";
    detailsEl.textContent = "Enter a width and a height greater than 0.";
    shapeEl.style.display = "none";
    newWidthEl.value = newHeightEl.value = "";
    return;
  }

  const [rw, rh] = simplify(w, h);
  const decimal = w / h;
  ratioEl.textContent = `${rw}:${rh}`;

  let text = `${decimal.toFixed(2)}:1`;
  // If the exact ratio is awkward (e.g. 1921:1080), suggest the nearest standard one.
  const near = closestCommon(w, h);
  if (near && (rw !== near.cw || rh !== near.ch) && near.diff < 0.02) {
    text += ` · closest standard ratio: ${near.cw}:${near.ch}`;
  }
  detailsEl.textContent = text;

  // Visualizer
  const scale = Math.min(STAGE_W / w, STAGE_H / h);
  shapeEl.style.display = "flex";
  shapeEl.style.width = `${w * scale}px`;
  shapeEl.style.height = `${h * scale}px`;
  shapeLabelEl.textContent = `${rw}:${rh} (${decimal.toFixed(2)}:1)`;

  // Keep the resize helper in sync if one field is already filled.
  if (newWidthEl.value) newHeightEl.value = fmt((parseFloat(newWidthEl.value) * h) / w);
}

newWidthEl.addEventListener("input", () => {
  const w = parseFloat(widthEl.value), h = parseFloat(heightEl.value);
  const nw = parseFloat(newWidthEl.value);
  newHeightEl.value = w > 0 && h > 0 && nw >= 0 ? fmt((nw * h) / w) : "";
});

newHeightEl.addEventListener("input", () => {
  const w = parseFloat(widthEl.value), h = parseFloat(heightEl.value);
  const nh = parseFloat(newHeightEl.value);
  newWidthEl.value = w > 0 && h > 0 && nh >= 0 ? fmt((nh * w) / h) : "";
});

$("copy").addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  if (ratioEl.textContent === "–") return;
  try {
    await navigator.clipboard.writeText(ratioEl.textContent);
    btn.textContent = "Copied!";
  } catch {
    btn.textContent = "Copy failed";
  }
  setTimeout(() => (btn.textContent = "Copy ratio"), 1200);
});

widthEl.addEventListener("input", update);
heightEl.addEventListener("input", update);
update();
