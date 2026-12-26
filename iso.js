/* iso.js — 2D로 그리는 것들: 블록 무늬, 장난감 그림(등각), 그림자 단서, 균형 그림, 저장용 그림 */
import { COL, KEYS } from "./toys.js";
import { p3 } from "./rules.js";
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
/** 색 구별 무늬. (0,0)이 가운데, r = 반지름 */
export function symbol(g, kind, r, ink) {
  g.save(); g.fillStyle = g.strokeStyle = ink; g.lineWidth = r * 0.34; g.lineCap = g.lineJoin = "round"; g.beginPath();
  if (kind === "dot") { g.arc(0, 0, r * 0.62, 0, 7); g.fill(); } if (kind === "ring") { g.arc(0, 0, r * 0.66, 0, 7); g.stroke(); }
  if (kind === "tri") { g.moveTo(0, -r * 0.85); g.lineTo(r * 0.85, r * 0.62); g.lineTo(-r * 0.85, r * 0.62); g.closePath(); g.fill(); }
  if (kind === "x") { g.moveTo(-r * 0.6, -r * 0.6); g.lineTo(r * 0.6, r * 0.6); g.moveTo(r * 0.6, -r * 0.6); g.lineTo(-r * 0.6, r * 0.6); g.stroke(); }
  if (kind === "wave") { for (const y of [-0.36, 0.36]) { g.moveTo(-r * 0.8, y * r); g.bezierCurveTo(-r * 0.3, (y - 0.6) * r, r * 0.3, (y + 0.6) * r, r * 0.8, y * r); } g.stroke(); }
  if (kind === "leaf") { g.moveTo(0, -r * 0.95); g.lineTo(r * 0.7, 0); g.lineTo(0, r * 0.95); g.lineTo(-r * 0.7, 0); g.closePath(); g.fill(); }
  if (kind === "heart") { g.moveTo(0, r * 0.8); g.bezierCurveTo(-r * 1.3, -r * 0.1, -r * 0.6, -r * 1.05, 0, -r * 0.35); g.bezierCurveTo(r * 0.6, -r * 1.05, r * 1.3, -r * 0.1, 0, r * 0.8); g.fill(); }
  if (kind === "star") { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.42 : r * 0.95; g[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); }
  g.restore();
}
/** 등각 그림. 앞(+z)이 왼쪽 아래, 오른쪽 옆면이 오른쪽 아래 */
export function iso(cv, cells, { sym = false, pad = 0.08, bg, box, dim = 1 } = {}) {
  const g = cv.getContext("2d"), W = cv.width, H = cv.height, [bx, by, bw, bh] = box || [0, 0, W, H]; if (bg) { g.fillStyle = bg; g.fillRect(bx, by, bw, bh); } if (!cells.size) return;
  const C = 0.866, P = (x, y, z) => [(x - z) * C, (x + z) * 0.5 - y]; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const list = [...cells].map(([k, c]) => [...p3(k), c]);
  for (const [x, y, z] of list) for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) { const [u, v] = P(x + a, y + b, z + c); x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); }
  const s = Math.min((bw * (1 - pad * 2)) / (x1 - x0), (bh * (1 - pad * 2)) / (y1 - y0)), ox = bx + bw / 2 - ((x0 + x1) / 2) * s, oy = by + bh / 2 - ((y0 + y1) / 2) * s, q = (x, y, z) => { const [u, v] = P(x, y, z); return [ox + u * s, oy + v * s]; };
  g.lineJoin = "round"; g.globalAlpha = dim; list.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
  const face = (pts, fill, line) => { g.beginPath(); pts.forEach((p, i) => g[i ? "lineTo" : "moveTo"](...p)); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = line; g.lineWidth = Math.max(0.6, s * 0.035); g.stroke(); };
  for (const [x, y, z, c] of list) { const h = COL[c].hex, ln = mix(h, "#1d1a3a", c === "K" ? 0.5 : 0.34); if (!cells.has(`${x},${y},${z + 1}`)) face([q(x, y, z + 1), q(x + 1, y, z + 1), q(x + 1, y + 1, z + 1), q(x, y + 1, z + 1)], mix(h, "#2a2050", 0.1), ln); if (!cells.has(`${x + 1},${y},${z}`)) face([q(x + 1, y, z), q(x + 1, y, z + 1), q(x + 1, y + 1, z + 1), q(x + 1, y + 1, z)], mix(h, "#2a2050", 0.3), ln); if (!cells.has(`${x},${y + 1},${z}`)) face([q(x, y + 1, z), q(x + 1, y + 1, z), q(x + 1, y + 1, z + 1), q(x, y + 1, z + 1)], mix(h, "#ffffff", 0.22), ln);
    if (sym && !cells.has(`${x},${y},${z + 1}`)) { const [u, v] = q(x + 0.5, y + 0.5, z + 1); g.save(); g.translate(u, v); g.transform(C, 0.5, 0, 1, 0, 0); symbol(g, COL[c].sym, s * 0.28, COL[c].ink); g.restore(); } }
  g.globalAlpha = 1;
}
/** 그림자 단서. want/now = Set("a,b"), nx·ny 칸. 채운 칸은 진하게, 넘친 칸은 빨간 X. col이 있으면 색 그림 */
export function sheet(cv, { nx, ny, want, now, flipX, top, row, col, nowCol, sym }) {
  const g = cv.getContext("2d"), W = cv.width, H = cv.height, s = Math.floor(Math.min(W / nx, H / ny)), ox = (W - s * nx) / 2, oy = (H - s * ny) / 2; g.clearRect(0, 0, W, H);
  for (let b = 0; b < ny; b++) for (let a = 0; a < nx; a++) {
    const k = a + "," + b, X = ox + (flipX ? nx - 1 - a : a) * s, Y = oy + (top ? b : ny - 1 - b) * s, w = want.has(k), n = now.has(k); g.fillStyle = "#eef2fb"; g.fillRect(X + 0.5, Y + 0.5, s - 1, s - 1);
    if (col) { if (w) { const c = COL[col.get(k)]; g.fillStyle = c.hex; g.globalAlpha = n && nowCol.get(k) === col.get(k) ? 1 : 0.55; g.fillRect(X + 0.5, Y + 0.5, s - 1, s - 1); g.globalAlpha = 1; if (sym) { g.save(); g.translate(X + s / 2, Y + s / 2); symbol(g, c.sym, s * 0.3, c.ink); g.restore(); } if (n && nowCol.get(k) === col.get(k) && !sym) { g.strokeStyle = c.ink; g.lineWidth = Math.max(1.5, s * 0.1); g.beginPath(); g.moveTo(X + s * 0.28, Y + s * 0.52); g.lineTo(X + s * 0.45, Y + s * 0.7); g.lineTo(X + s * 0.74, Y + s * 0.32); g.stroke(); } } }
    else if (w) { g.fillStyle = n ? "#26304f" : "#a9b6d6"; g.fillRect(X, Y, s, s); }
    if ((n && !w) || (col && n && w && nowCol.get(k) !== col.get(k))) { g.strokeStyle = "#d92b2b"; g.lineWidth = Math.max(2, s * 0.14); g.beginPath(); g.moveTo(X + s * 0.25, Y + s * 0.25); g.lineTo(X + s * 0.75, Y + s * 0.75); g.moveTo(X + s * 0.75, Y + s * 0.25); g.lineTo(X + s * 0.25, Y + s * 0.75); g.stroke(); }
  }
  if (row !== undefined && !top) { g.strokeStyle = "#ff5a3c"; g.lineWidth = Math.max(2, s * 0.1); g.strokeRect(ox + 1, oy + (ny - 1 - row) * s + 1, nx * s - 2, s - 2); }
}
/** 무게 중심: 위에서 본 판, 발 디딘 칸, 중심점 */
export function scale(cv, [w, , d], b, n) {
  const g = cv.getContext("2d"), W = cv.width, H = cv.height, s = Math.floor(Math.min(W / w, H / d)), ox = (W - s * w) / 2, oy = (H - s * d) / 2; g.clearRect(0, 0, W, H); g.fillStyle = "#eef2fb"; for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) g.fillRect(ox + x * s + 0.5, oy + z * s + 0.5, s - 1, s - 1);
  for (const [x, z] of b.feet) { g.fillStyle = "#26304f"; g.fillRect(ox + x * s, oy + z * s, s, s); } if (!n) return; const X = ox + (b.x + 0.5) * s, Y = oy + (b.z + 0.5) * s, f = b.feet[0], ok = b.feet.length === 1 && Math.abs(b.x - f[0]) <= 0.5 && Math.abs(b.z - f[1]) <= 0.5;
  if (f) { g.strokeStyle = "#8a96b8"; g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X, Y); g.lineTo(ox + (f[0] + 0.5) * s, oy + (f[1] + 0.5) * s); g.stroke(); g.setLineDash([]); } g.beginPath(); g.arc(X, Y, s * 0.32, 0, 7); g.fillStyle = ok ? "#1f9d5a" : "#ff5a3c"; g.fill(); g.lineWidth = Math.max(2, s * 0.1); g.strokeStyle = "#fff"; g.stroke();
}
export function chip(c, size, sym) { const cv = document.createElement("canvas"); cv.width = cv.height = size; const g = cv.getContext("2d"); g.fillStyle = COL[c].hex; g.fillRect(0, 0, size, size); if (sym) { g.translate(size / 2, size / 2); symbol(g, COL[c].sym, size * 0.3, COL[c].ink); } return cv; }
export { KEYS };
