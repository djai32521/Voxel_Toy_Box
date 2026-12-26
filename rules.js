/* rules.js — 블록 세기, 통과 조건, 오늘의 퍼즐, AI 설계도 손질. 화면과 분리된 순수 함수
 * 장난감 = Map("x,y,z" → 색 글자). 조건은 "정해 둔 답과 같은가"가 아니라 "조건을 만족하는가"로 본다 */
import { TOYS, STAGES, BOX, KEYS } from "./toys.js";
export const k3 = (x, y, z) => x + "," + y + "," + z, p3 = (k) => k.split(",").map(Number);
export const N6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
export function cellsOf(L) { const m = new Map(); L.forEach((rows, y) => rows.forEach((r, z) => [...r].forEach((c, x) => c !== "." && m.set(k3(x, y, z), c)))); return m; }
export const dimsOf = (L) => [L[0][0].length, L.length, L[0].length];
export function count(cells) { const n = {}; for (const c of cells.values()) n[c] = (n[c] || 0) + 1; return n; }
export const total = (n) => Object.values(n).reduce((a, b) => a + b, 0);
export const sameCount = (a, b) => KEYS.every((k) => (a[k] || 0) === (b[k] || 0));
export function groups(cells) { const seen = new Set(), out = []; for (const s of cells.keys()) { if (seen.has(s)) continue; const g = [], q = [s]; seen.add(s); while (q.length) { const k = q.pop(), [x, y, z] = p3(k); g.push(k); for (const [a, b, c] of N6) { const n = k3(x + a, y + b, z + c); if (cells.has(n) && !seen.has(n)) { seen.add(n); q.push(n); } } } out.push(g); } return out; }
/** 그림자: F 앞(x,y) · S 옆(z,y) · T 위(x,z). C 앞에서 보이는 색 */
export function shadow(cells, v) { const s = new Set(); for (const k of cells.keys()) { const [x, y, z] = p3(k); s.add(v === "F" ? x + "," + y : v === "S" ? z + "," + y : x + "," + z); } return s; }
export function frontColor(cells) { const m = new Map(), d = new Map(); for (const [k, c] of cells) { const [x, y, z] = p3(k), q = x + "," + y; if (!d.has(q) || d.get(q) < z) { d.set(q, z); m.set(q, c); } } return m; }
const eqSet = (a, b) => a.size === b.size && [...a].every((k) => b.has(k)), eqMap = (a, b) => a.size === b.size && [...a].every(([k, v]) => b.get(k) === v);
export function balance(cells) { let n = 0, sx = 0, sz = 0; const feet = []; for (const k of cells.keys()) { const [x, y, z] = p3(k); n++; sx += x; sz += z; if (y === 0) feet.push([x, z]); } return { x: n ? sx / n : 0, z: n ? sz / n : 0, feet }; }
/** 같은 모양·같은 색인가. 옮기기, 뒤집기, 90도 돌리기는 같은 것으로 친다 */
function norm(g, cells, f) { const p = g.map((k) => { const [x, y, z] = p3(k), [a, b] = f(x, z); return [a, y, b, cells.get(k)]; }), mx = Math.min(...p.map((q) => q[0])), mz = Math.min(...p.map((q) => q[2])); return p.map(([a, y, b, c]) => [a - mx, y, b - mz, c].join()).sort().join("|"); }
const TF = [(x, z) => [x, z], (x, z) => [-x, z], (x, z) => [x, -z], (x, z) => [-x, -z], (x, z) => [z, x], (x, z) => [-z, x], (x, z) => [z, -x], (x, z) => [-z, -x]];
export const twin = (cells, g) => { const a = norm(g[0], cells, TF[0]); return TF.some((f) => norm(g[1], cells, f) === a); };
/** 바깥 공기가 닿는 빈칸을 훑어 동전에 닿으면 새는 것 */
export function leak(cells, coins, [w, h, d]) { const seen = new Set(), q = [[-1, -1, -1]], C = new Set(coins), hit = new Set(); seen.add("-1,-1,-1"); while (q.length) { const [x, y, z] = q.pop(); for (const [a, b, c] of N6) { const X = x + a, Y = y + b, Z = z + c, k = k3(X, Y, Z); if (X < -1 || Y < -1 || Z < -1 || X > w || Y > h || Z > d || seen.has(k) || cells.has(k)) continue; seen.add(k); if (C.has(k)) hit.add(k); q.push([X, Y, Z]); } } return hit; }

/** 단계 자료 준비: 정답(할머니의 답), 본, 크기 */
export function prep(st) {
  const T = st.L ? { L: st.L, box: st.box } : TOYS[st.to], ans = cellsOf(T.L), [w, h, d] = dimsOf(T.L), S = { ...st, ans, dim: [w, h, d], need: count(ans) };
  S.start = st.fromL ? cellsOf(st.fromL) : cellsOf(TOYS[st.from].L); S.sdim = dimsOf(st.fromL || TOYS[st.from].L);
  S.sh = { F: shadow(ans, "F"), S: shadow(ans, "S"), T: shadow(ans, "T") }; S.fc = frontColor(ans);
  const pick = st.ghost === "half" ? (x) => x <= (w - 1) / 2 : st.ghost === "part" ? st.part : () => true;
  S.gh = new Map(); if (st.ghost) for (const [k, c] of ans) if (pick(...p3(k))) S.gh.set(k, c);
  // 부위 번호: 정답의 색이 같은 칸끼리 한 부위
  const ids = [...new Set(ans.values())]; S.reg = new Map([...ans].map(([k, c]) => [k, ids.indexOf(c)])); S.nreg = ids.length;
  return S;
}
/** 조건 하나를 검사. 되돌려 주는 값 = 통과 여부 */
export const CK = {
  match: (S, c) => eqMap(c, S.ans),
  half: (S, c) => [...S.gh].every(([k, v]) => c.get(k) === v),
  part: (S, c) => [...S.gh].every(([k, v]) => c.get(k) === v),
  sym: (S, c) => c.size > 0 && [...c].every(([k, v]) => { const [x, y, z] = p3(k); return c.get(k3(S.dim[0] - 1 - x, y, z)) === v; }),
  shape: (S, c) => c.size === S.ans.size && [...c.keys()].every((k) => S.ans.has(k)),
  region: (S, c) => { const by = new Map(), used = new Map(); for (const [k, v] of c) { const r = S.reg.get(k); if (r === undefined) continue; if (by.has(r) && by.get(r) !== v) return false; by.set(r, v); if (used.has(v) && used.get(v) !== r) return false; used.set(v, r); } return by.size === S.nreg; },
  shF: (S, c) => eqSet(shadow(c, "F"), S.sh.F), shS: (S, c) => eqSet(shadow(c, "S"), S.sh.S), shT: (S, c) => eqSet(shadow(c, "T"), S.sh.T),
  front: (S, c) => eqMap(frontColor(c), S.fc),
  under: (S, c) => c.size > 0 && [...c.keys()].every((k) => { const [x, y, z] = p3(k); return y === 0 || c.has(k3(x, y - 1, z)); }),
  link: (S, c) => c.size > 0 && groups(c).length === 1 && [...c.keys()].some((k) => p3(k)[1] === 0),
  foot: (S, c) => balance(c).feet.length === 1,
  bal: (S, c) => { const b = balance(c); if (b.feet.length !== 1) return false; const [x, z] = b.feet[0]; return Math.abs(b.x - x) <= 0.5 && Math.abs(b.z - z) <= 0.5; },
  two: (S, c) => { const g = groups(c); return g.length === 2 && g.every((q) => q.some((k) => p3(k)[1] === 0)); },
  same: (S, c) => { const g = groups(c); return g.length === 2 && g[0].length === g[1].length && twin(c, g); },
  moved: (S, c) => moved(S, c) <= S.moves,
  coin: (S, c) => S.coins.every((k) => !c.has(k)) && leak(c, S.coins, S.dim).size === 0,
  apart: (S, c) => c.size > 0 && clash(c).size === 0,
};
export const moved = (S, c) => [...S.start].filter(([k, v]) => c.get(k) !== v).length;
export function clash(c) { const s = new Set(); for (const [k, v] of c) { const [x, y, z] = p3(k); for (const [a, b, d] of N6) if (c.get(k3(x + a, y + b, z + d)) === v) { s.add(k); break; } } return s; }
/** 전체 판정: 블록을 모두 썼는가 + 단계 조건 */
export function judge(S, cells) { const all = sameCount(count(cells), S.need), list = [["all", all], ...S.ck.map((c) => [c, CK[c](S, cells)])]; return { list, ok: list.every((q) => q[1]) }; }

/* ---------- 오늘의 퍼즐 ---------- */
export function rng(s) { let a = (s * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const toL = (cells, [w, h, d]) => Array.from({ length: h }, (_, y) => Array.from({ length: d }, (_, z) => Array.from({ length: w }, (_, x) => cells.get(k3(x, y, z)) || ".").join("")));
export function makeDaily(seed) {
  const r = rng(seed), R = (n) => Math.floor(r() * n), pick = (a) => a[R(a.length)];
  for (let guard = 0; guard < 400; guard++) {
    const pal = KEYS.filter((k) => k !== "K").sort(() => r() - 0.5), [body, head, acc, leg] = pal, m = new Map(), w = 5, d = 6, h = 7, put = (x, y, z, c) => { if (x >= 0 && x < w && y >= 0 && y < h && z >= 0 && z < d) for (const X of [x, w - 1 - x]) m.set(k3(X, y, z), c); };
    const len = 2 + R(2), tall = 1 + R(2), y0 = 1, z0 = 1, kind = R(3); // 0 네발 1 두발 2 바퀴
    for (let y = 0; y < tall; y++) for (let z = 0; z < len; z++) { put(1, y0 + y, z0 + z, body); put(2, y0 + y, z0 + z, body); }
    if (kind === 1) put(1, 0, z0 + len - 1, leg); else { const x = kind === 2 ? 0 : 1; put(x, 0, z0, leg); put(x, 0, z0 + len - 1, leg); if (kind === 2) { put(1, 0, z0, body); put(1, 0, z0 + len - 1, body); } }
    const hy = y0 + tall, hz = z0 + len - 1; put(1, hy, hz, head); put(2, hy, hz, head); if (r() < 0.6) { put(1, hy + 1, hz, head); put(2, hy + 1, hz, head); }
    const top = m.has(k3(2, hy + 1, hz)) ? hy + 1 : hy; put(1, top, hz + 1, "K"); if (r() < 0.6) put(2, top, hz + 1, acc);
    const ear = R(3); if (ear === 0) put(1, top + 1, hz, acc); else if (ear === 1) put(2, top + 1, hz, acc); else put(0, top, hz, acc);
    if (r() < 0.75) put(2, y0 + tall - 1, 0, acc); if (r() < 0.5) put(0, y0 + tall - 1, z0 + (len >> 1), acc);
    if (m.size < 20 || m.size > 34 || groups(m).length !== 1 || new Set(m.values()).size < 4) continue;
    const L = toL(m, [w, h, d]).slice(0, 1 + Math.max(...[...m.keys()].map((k) => p3(k)[1])));
    const rule = pick(["shadow", "count", "half", "front"]), base = { shadow: { ck: ["shF", "shS", "shT", "link"], clue: ["F", "S", "T"] }, count: { ck: ["shape", "region"], ghost: "region" }, half: { ck: ["half", "sym"], ghost: "half" }, front: { ck: ["front", "shS", "link"], clue: ["C", "S"] } }[rule];
    // 시작 장난감 = 같은 블록을 차곡차곡 쌓은 꾸러미
    const list = KEYS.flatMap((k) => Array(count(m)[k] || 0).fill(k)), f = new Map(); list.forEach((c, i) => f.set(k3(i % 3, Math.floor(i / 9), Math.floor(i / 3) % 3), c)); const fh = Math.ceil(list.length / 9);
    return { id: "daily", rule, L, fromL: toL(f, [3, fh, 3]), mv: pick(["hop", "waddle", "stomp", "sway"]), slack: 14, ...base };
  }
  throw new Error("daily " + seed);
}

/* ---------- 말로 주문한 설계도 손질 ---------- */
/** AI가 준 층 그림을 가진 블록에 딱 맞춘다. 되돌려 주는 값: { cells, fixed } 또는 { err } */
export function fitPlan(layers, boxCount, [W, H, D] = [7, 8, 7]) {
  if (!Array.isArray(layers) || !layers.length) return { err: "empty" };
  const cells = new Map(); layers.slice(0, H).forEach((rows, y) => (Array.isArray(rows) ? rows : String(rows).split(/[\n/|]/)).slice(0, D).forEach((r, z) => [...String(r).toUpperCase()].slice(0, W).forEach((c, x) => { if (KEYS.includes(c)) cells.set(k3(x, y, z), c); })));
  if (cells.size < 8) return { err: "small" };
  let fixed = 0; const need = total(boxCount), drop = (k) => { cells.delete(k); fixed++; };
  const low = Math.min(...[...cells.keys()].map((k) => p3(k)[1])); if (low) { const c = [...cells]; cells.clear(); c.forEach(([k, v]) => { const [x, y, z] = p3(k); cells.set(k3(x, y - low, z), v); }); }
  const g = groups(cells).sort((a, b) => b.length - a.length); g.slice(1).flat().forEach(drop); // 떨어진 조각
  if (![...cells.keys()].some((k) => p3(k)[1] === 0)) { const m = Math.min(...[...cells.keys()].map((k) => p3(k)[1])), c = [...cells]; cells.clear(); c.forEach(([k, v]) => { const [x, y, z] = p3(k); cells.set(k3(x, y - m, z), v); }); }
  const nb = (k) => { const [x, y, z] = p3(k); return N6.map(([a, b, c]) => k3(x + a, y + b, z + c)); };
  while (cells.size > need) { // 떼어도 이어지는 블록 가운데 안쪽 것부터
    const c = [...cells.keys()].map((k) => [k, nb(k).filter((n) => cells.has(n)).length]).sort((a, b) => b[1] - a[1]); let ok = false;
    for (const [k] of c) { const v = cells.get(k); cells.delete(k); if (groups(cells).length === 1 && [...cells.keys()].some((q) => p3(q)[1] === 0)) { ok = true; fixed++; break; } cells.set(k, v); } if (!ok) return { err: "link" };
  }
  while (cells.size < need) { // 이웃이 가장 많은 빈칸부터 채운다
    let best = null, bs = -1; for (const k of cells.keys()) for (const n of nb(k)) { const [x, y, z] = p3(n); if (cells.has(n) || x < 0 || y < 0 || z < 0 || x >= W || y >= H || z >= D) continue; const s = nb(n).filter((q) => cells.has(q)).length * 10 - y; if (s > bs) { bs = s; best = [n, cells.get(k)]; } } if (!best) return { err: "room" }; cells.set(...best); fixed++;
  }
  const have = count(cells), over = KEYS.filter((k) => (have[k] || 0) > (boxCount[k] || 0)); // 색 개수 맞추기
  for (const k of over) { const list = [...cells].filter((q) => q[1] === k).map((q) => q[0]).reverse(); while (have[k] > (boxCount[k] || 0)) { const to = KEYS.filter((q) => (have[q] || 0) < (boxCount[q] || 0)).sort((a, b) => boxCount[b] - (have[b] || 0) - (boxCount[a] - (have[a] || 0)))[0]; cells.set(list.pop(), to); have[k]--; have[to] = (have[to] || 0) + 1; fixed++; } }
  return sameCount(count(cells), boxCount) && groups(cells).length === 1 ? { cells, fixed } : { err: "fit" };
}
export { STAGES, BOX, toL };
