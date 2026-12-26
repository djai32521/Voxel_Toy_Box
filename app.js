/* app.js — 화면 흐름: 부수기 → 상자 → 다시 만들기 → 깨우기, 도감, 오늘의 꾸러미, 내 맘대로, 말로 주문(Gemini) */
import { $, $$, DEMO, Q, S as C, initCore, store, t, esc, setupChrome, toast, gemini, langName } from "./core.js";
import { COL, KEYS, BOX, TOYS, DEX, STAGES, CHAP, SAMPLES } from "./toys.js";
import * as R from "./rules.js";
import { iso, sheet, scale, chip } from "./iso.js";
import * as U from "./sound.js";
import * as E from "./scene.js";
initCore("toybox");
const { p3, k3 } = R, touch = matchMedia("(pointer:coarse)").matches, L = (o) => o[C.lang] || o.ko;
const sv = Object.assign({ stars: {}, builds: {}, mine: [], daily: {}, end: 0 }, store.get("save", {})), set = Object.assign({ sym: 0, calm: matchMedia("(prefers-reduced-motion:reduce)").matches ? 1 : 0, light: 0, pad: touch ? 1 : 0 }, store.get("set", {})), keep = () => store.set("save", sv);
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); }, ro = (w) => { const f = (w.charCodeAt(w.length - 1) - 0xac00) % 28; return w + (f && f !== 8 ? "으로" : "로"); };
const pack = (cells) => [...cells], unpack = (a) => new Map(a), dimOf = (cells) => { const m = [1, 1, 1]; for (const k of cells.keys()) p3(k).forEach((v, i) => (m[i] = Math.max(m[i], v + 1))); return m; };

/* ---------- 소리 ---------- */
let AC = null, SN = null, SG = null; function audio() { if (AC || !C.sound) return; try { AC = new AudioContext(); SG = AC.createGain(); SG.connect(AC.destination); SN = U.build(AC, SG); } catch { AC = null; } }
function snd(fx, a = {}) { if (window.__alog) window.__alog.push({ t: performance.now() / 1000, fx, a }); if (!C.sound || !AC) return; if (AC.state === "suspended") AC.resume(); SG.gain.value = C.vol; U.fx(SN, fx, AC.currentTime + 0.005, a); }
addEventListener("pointerdown", audio, true); addEventListener("keydown", audio, true); E.opt.snd = (f, a) => { if (!menuOn() || window.__alog) snd(f, a); };
const menuOn = () => !$("#menu").hidden;

/* ---------- 상태 ---------- */
let G = null, box = "A", hero = 0, heroOn = 0, plan = null;
const occGet = () => { const m = new Map(); for (const [k, c] of G.occ) m.set(k, c); return m; };
const stageNo = (id) => STAGES.findIndex((s) => s.id === id), opened = (i) => i === 0 || sv.stars[STAGES[i - 1].id] > 0 || Q.has("all");
const toyName = (S) => (S.to && TOYS[S.to] ? L(TOYS[S.to]) : S.id === "daily" ? t("dailyName") : S.name || t("mineDef"));
function apply() { E.opt.sym = !!set.sym; E.opt.calm = !!set.calm; E.opt.light = !!set.light; store.set("set", set); document.body.classList.toggle("pad", !!set.pad); $("#pad").hidden = !set.pad; }

/** 놀이 시작. S = rules.prep 결과 */
function begin(S, o = {}) {
  E.flush(); E.endParade(); heroOn++; $("#menu").hidden = true; $("#play").hidden = false; $("#ending").hidden = true; $("#result").hidden = true; document.body.classList.add("playing"); document.body.classList.remove("fin");
  G = { S, o, occ: new Map(), ph: "toy", L: 0, col: null, mode: "put", sym: false, hist: [], op: null, cut: 0, hints: 0, cur: [S.dim[0] >> 1, S.dim[2] >> 1], showCur: false, n: R.total(S.need), auto: 0 };
  let start = S.start, dim = S.sdim; if (S.via) { start = R.cellsOf(TOYS[S.via].L); dim = R.dimsOf(TOYS[S.via].L); } const i = stageNo(S.id), pv = i > 0 && STAGES[i - 1].to === S.from && sv.builds[S.from]; if (pv) { start = unpack(pv); dim = R.dimsOf(TOYS[S.from].L); } G.startCells = start;
  E.setWall(null); E.setMirror(null); E.load(start, dim); E.setTray(false); E.look(-0.5, 0.52, true); if (S.wall) E.setWall(S.sh.F); $("#dock").hidden = $("#topBtn").hidden = $("#lay").hidden = $("#wakeBtn").hidden = true; $("#hitBtn").hidden = false; $("#hitBtn").textContent = t("hit"); texts(); layout(true); $("#cv").focus({ preventScroll: true });
}
function texts() { if (!G) return; const S = G.S, i = stageNo(S.id), st = t("st")[S.id]; $("#hName").innerHTML = (G.o.ex ? `<span class="ex hx">${t("aiEx")}</span>` : "") + esc((i >= 0 ? i + 1 + ". " : "") + (S.id === "order" ? S.name : st[0])); $("#hRule").textContent = S.id === "daily" ? t("dr")[S.rule] : st[1]; E.label(t("front")); E.regionNames(C.lang === "en"); const from = S.via || S.from; if (G.ph === "toy") coach(S.via ? t("cVia") : from ? (C.lang === "ko" ? t("cTap", { t: L(TOYS[from]) }).replace(/(\S+)를 /, (_, w) => josa(w, "을", "를") + " ") : t("cTap", { t: L(TOYS[from]).toLowerCase() })) : t("cHere")); buildHud(); refresh(); }
const coach = (s) => { $("#coach").textContent = s || ""; };
function smash(pt) {
  if (!G || G.ph !== "toy") return; G.ph = "fall"; $("#hitBtn").hidden = true; coach(t("cFall")); E.setTray(true); E.look(null, 0.66); const S = G.S, me = G;
  E.shatter(pt, () => { if (G !== me) return; if (S.via) { E.assemble(S.start, S.sdim, () => { if (G !== me) return; for (const [k, c] of S.start) G.occ.set(k, c); open(); }); return; } open(); });
}
function open() {
  const S = G.S; E.setDim(S.dim); G.ph = "build"; E.look(S.mirror ? 0.35 : -0.5, S.mirror ? 0.5 : S.wall ? 0.6 : 0.74); if (S.mirror) E.setMirror(S.ans); if (S.coins) E.setCoins(S.coins);
  if (S.ghost) E.setGhost(new Map([...S.gh].map(([k, c]) => [k, S.ghost === "region" ? "r" + S.reg.get(k) : S.ghost === "shape" ? "n" : c])), (k) => G?.occ.has(k)); $("#dock").hidden = $("#topBtn").hidden = $("#lay").hidden = false; G.col = firstCol(); setLayer(0); buildHud(); layout(); refresh(); coach(t(S.auto ? "cSweep" : S.ghost === "color" || S.ghost === "half" ? "cColor" : "cBuild"));
  if (G.o.auto) { coach(t("cAuto")); $("#dock").hidden = $("#topBtn").hidden = $("#lay").hidden = true; const me = G; G.ph = "auto"; E.assemble(S.ans, S.dim, () => { if (G !== me) return; for (const [k, c] of S.ans) G.occ.set(k, c); G.ph = "build"; refresh(); wake(); }, 0.07); }
}
const firstCol = () => KEYS.filter((c) => E.left(c)).sort((a, b) => E.left(b) - E.left(a))[0] || G.col;
function setLayer(l) { G.L = Math.max(0, Math.min(G.S.dim[1] - 1, l)); E.setLayer(G.L, G.mode !== "turn" && G.occ.size < G.n); drawLay(); curShow(); clues(); }
/* ---------- 놓기 · 떼기 ---------- */
const inb = ([x, y, z]) => { const d = G.S.dim; return x >= 0 && y >= 0 && z >= 0 && x < d[0] && y < d[1] && z < d[2]; };
const fullGhost = () => ["color", "shape", "region"].includes(G.S.ghost), fixedCol = (k) => (["color", "half", "part"].includes(G.S.ghost) ? G.S.gh.get(k) : null);
const near = (k, c) => R.N6.some(([a, b, d]) => { const [x, y, z] = p3(k); return G.occ.get(k3(x + a, y + b, z + d)) === c; });
/** 되돌려 주는 값: 놓았으면 true, 못 놓으면 이유 */
function canPut(k, c) { const S = G.S; if (!inb(p3(k)) || G.occ.has(k)) return "busy"; if (S.coins?.includes(k)) return "busy"; if (fullGhost() && !S.gh.has(k)) return "cOut"; const f = fixedCol(k); if (f && f !== c) return ["cNo", f]; if (!E.left(c)) return ["cNone", c]; return true; }
function put1(k, drag) { const c = G.S.auto ? G.S.gh.get(k) || G.col : G.col, ok = canPut(k, c); if (ok !== true) { if (!drag && ok !== "busy") { snd("no"); say(ok); } return false; } if (drag && G.S.ck.includes("apart") && near(k, c)) return false; E.put(k, c); G.occ.set(k, c); G.op.push(["put", k, c]); if (!drag && G.S.ck.includes("apart") && near(k, c)) say("cSame"); return true; }
function put(k, drag) { const a = put1(k, drag); if (G.sym) { const [x, y, z] = p3(k), m = G.S.dim[0] - 1 - x; if (m !== x) put1(k3(m, y, z), true); } if (a) after(); return a; }
function cut1(k) { const c = G.occ.get(k); if (!c) return false; E.cut(k); G.occ.delete(k); G.op.push(["cut", k, c]); G.cut++; return true; }
function cut(k) { const a = cut1(k); if (G.sym) { const [x, y, z] = p3(k); cut1(k3(G.S.dim[0] - 1 - x, y, z)); } if (a) after(); return a; }
const say = (m) => { const [k, c] = Array.isArray(m) ? m : [m]; coach(t(k, { c: c ? L(COL[c]) : "" })); };
const startOp = () => (G.op = []), endOp = () => { if (G.op?.length) G.hist.push(G.op); G.op = null; if (!E.left(G.col)) { G.col = firstCol(); pal(); } };
function undo() { const o = G?.ph === "build" && G.hist.pop(); if (!o) return; for (const [w, k, c] of o.reverse()) { if (w === "put") { E.cut(k); G.occ.delete(k); } else { E.put(k, c); G.occ.set(k, c); } } after(); }
function hint() {
  if (G?.ph !== "build") return; const { ans } = G.S; if (!ans || G.S.id === "free") return; G.hints++; startOp(); const bad = [...G.occ].filter(([k, c]) => ans.get(k) !== c).map((q) => q[0]);
  if (bad.length) { const n = G.cut; bad.slice(0, 6).forEach((k, i) => { const c = G.occ.get(k); E.cut(k, i * 0.05); G.occ.delete(k); G.op.push(["cut", k, c]); }); G.cut = n; coach(t("cHintOff")); }
  else { const nx = [...ans].filter(([k]) => !G.occ.has(k)).sort((a, b) => p3(a[0])[1] - p3(b[0])[1]).slice(0, 2); if (nx.length) { const l = p3(nx[0][0])[1]; if (l !== G.L) setLayer(l); nx.forEach(([k, c], i) => { E.put(k, c, i * 0.1); G.occ.set(k, c); G.op.push(["put", k, c]); }); coach(t("cHintOn")); } }
  endOp(); after(true);
}
/** 블록이 바뀐 뒤 */
function after(quiet) {
  const S = G.S; if (S.gh.size || S.mirror) { const lay = (y) => [...S.ans].filter(([k]) => p3(k)[1] === y), full = (y) => lay(y).every(([k]) => G.occ.has(k)); if (S.ghost !== "part" && !S.mirror && full(G.L)) { let n = 0; while (n < S.dim[1] && full(n)) n++; if (n < S.dim[1] && n !== G.L) { snd("layer", { i: n % 5 }); const me = G; E.after(0.22, () => { if (G === me && G.ph === "build" && !drag) setLayer(n); else if (G === me && drag) G.auto = n + 1; }); } } }
  if (!E.left(G.col)) { const c = firstCol(); if (!drag && c) { G.col = c; } } refresh(); if (!quiet) { const all = KEYS.every((c) => !E.left(c)); if (all) coach(t(R.judge(S, G.occ).ok ? "cReady" : "cLast")); else if ($("#coach").textContent !== t("cSweep") || G.occ.size > 6) coach(""); }
}
/* ---------- 화면 표시 ---------- */
const ICON = { put: '<path d="M12 3v11m-4-4l4 4 4-4M4 17v4h16v-4"/>', cut: '<path d="M12 15V4m-4 4l4-4 4 4M4 17v4h16v-4"/>', turn: '<path d="M4 11a8 5 0 1 1 3 5M4 20v-4h4"/>', undo: '<path d="M8 5L3 10l5 5M3 10h11a6 6 0 0 1 0 11h-3"/>', hint: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10c1 1 1 2 1 2h6s0-1 1-2a6 6 0 0 0-4-10z"/>', sym: '<path d="M12 3v18M8 7H3v10h5M16 7h5v10h-5"/>' };
const canSym = () => G.S.ghost !== "half" && !["sweep", "color", "half", "mirror"].includes(G.S.id);
function buildHud() {
  if (!G) return; const S = G.S, cols = KEYS.filter((c) => S.need[c]); $("#pal").innerHTML = cols.map((c, i) => `<button data-c="${c}" aria-label="${L(COL[c])}"></button>`).join(""); $$("#pal button").forEach((b) => { b.append(chip(b.dataset.c, 56, set.sym), document.createElement("span")); b.onclick = () => { G.col = b.dataset.c; if (G.mode !== "put") mode("put"); snd("tick"); pal(); curShow(); }; });
  $("#modes").innerHTML = ["put", "cut", "turn"].map((m) => `<button data-m="${m}"><svg viewBox="0 0 24 24">${ICON[m]}</svg>${t({ put: "mPut", cut: "mCut", turn: "mTurn" }[m])}</button>`).join("") + ["undo", "hint", "sym"].map((m) => `<button data-a="${m}"><svg viewBox="0 0 24 24">${ICON[m]}</svg>${t(m)}</button>`).join(""); $$("#modes [data-m]").forEach((b) => (b.onclick = () => { mode(b.dataset.m); snd("tick"); })); $("[data-a=undo]").onclick = undo; $("[data-a=hint]").onclick = hint; $("[data-a=hint]").disabled = S.id === "free"; const sy = $("[data-a=sym]"); sy.disabled = !canSym(); sy.onclick = () => { G.sym = !G.sym; snd("tick"); modes(); };
  $("#pad").innerHTML = [["l", "⟲"], ["U", "▲"], ["r", "⟳"], ["+", `<small>${t("up")}</small>`], ["L", "◀"], ["D", "▼"], ["R", "▶"], ["-", `<small>${t("down")}</small>`], ["go", ""]].map(([k, h]) => `<button data-p="${k}" class="${k === "go" ? "go" : ""}" aria-label="${{ l: "turn left", r: "turn right", U: "up", D: "down", L: "left", R: "right" }[k] || ""}">${h}</button>`).join(""); $$("#pad button").forEach(padBtn);
  const cl = S.clue || (S.mirror ? [] : []); $("#clues").className = cl.length === 1 ? "one" : cl.length === 2 ? "two" : ""; $("#clues").innerHTML = cl.map((c) => `<button data-v="${c}"><canvas width="240" height="240"></canvas>${t("cl" + c)}</button>`).join(""); $$("#clues button").forEach((b) => (b.onclick = () => { snd("tick"); const v = b.dataset.v; if (v === "F" || v === "C") E.look(0, 0.12); else if (v === "S") E.look(-Math.PI / 2, 0.12); else if (v === "T" || v === "bal") E.look(0, 1.48); else E.look(-0.5, 0.6); }));
  $("#layT").innerHTML = Array.from({ length: S.dim[1] }, (_, i) => `<i data-l="${i}">${i + 1}</i>`).join(""); modes(); pal();
}
const pal = () => $$("#pal button").forEach((b) => { const n = G.ph === "build" || G.ph === "auto" ? E.left(b.dataset.c) : 0; b.lastChild.textContent = n; b.classList.toggle("zero", !n); b.setAttribute("aria-pressed", b.dataset.c === G.col && G.mode === "put"); });
function mode(m) { G.mode = m; E.setLayer(G.L, m !== "turn"); modes(); pal(); curShow(); }
function modes() { $$("#modes [data-m]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === G.mode)); $("[data-a=sym]")?.setAttribute("aria-pressed", G.sym); const go = $("#pad .go"); if (go) go.textContent = t(G.mode === "cut" ? "pCut" : "pPut"); }
function drawLay() { if (!G) return; const S = G.S, n = {}; for (const k of G.occ.keys()) { const y = p3(k)[1]; n[y] = (n[y] || 0) + 1; } $$("#layT i").forEach((e, i) => { e.className = (i === G.L ? "on " : "") + (n[i] ? "has " : "") + (S.ghost && S.ghost !== "part" && [...S.ans.keys()].every((k) => p3(k)[1] !== i || G.occ.has(k)) ? "full" : ""); }); $("#lay").setAttribute("aria-valuenow", G.L + 1); $("#lay").setAttribute("aria-valuemin", 1); $("#lay").setAttribute("aria-valuemax", S.dim[1]); }
function clues() {
  if (!G) return; const S = G.S, c = G.occ, [w, h, d] = S.dim; $$("#clues button").forEach((b) => { const cv = b.firstChild, v = b.dataset.v, sz = v === "F" || v === "C" ? [w, h] : v === "S" ? [d, h] : [w, d], u = 34; if (v !== "pic") { cv.width = sz[0] * u; cv.height = sz[1] * u; cv.style.aspectRatio = "1"; }
    if (v === "F") sheet(cv, { nx: w, ny: h, want: S.sh.F, now: R.shadow(c, "F"), row: G.L }); if (v === "S") sheet(cv, { nx: d, ny: h, want: S.sh.S, now: R.shadow(c, "S"), row: G.L, flipX: true }); if (v === "T") sheet(cv, { nx: w, ny: d, want: S.sh.T, now: R.shadow(c, "T"), top: true });
    if (v === "C") { const f = R.frontColor(c); sheet(cv, { nx: w, ny: h, want: S.sh.F, now: new Set(f.keys()), col: S.fc, nowCol: f, row: G.L, sym: set.sym }); } if (v === "bal") scale(cv, S.dim, R.balance(c), c.size); if (v === "pic") { cv.getContext("2d").clearRect(0, 0, 240, 240); iso(cv, S.ans, { sym: set.sym }); } });
}
function refresh() {
  if (!G) return; const S = G.S, b = G.ph === "build", out = b || G.ph === "auto" ? G.occ.size : G.ph === "done" || G.ph === "wake" ? G.n : 0, cells = G.ph === "toy" || G.ph === "fall" ? new Map() : G.occ, j = R.judge(S, cells); $("#hCount").textContent = G.ph === "toy" ? t("count", { a: 0, b: G.n, n: G.n }) : t("count", { a: G.n - out, b: out, n: G.n }); pal(); clues(); drawLay();
  $("#checks").innerHTML = j.list.map(([c, ok]) => `<li class="${ok ? "ok" : ""}" data-ck="${c}">${t("ck")[c]}${c === "moved" && G.occ.size ? ` (${R.moved(S, G.occ)})` : ""}</li>`).join(""); if (S.coins && G.ph !== "toy" && G.ph !== "fall") E.setCoins(R.CK.coin(S, cells) ? [] : S.coins); if (S.ck.includes("apart")) E.setBad([...R.clash(cells)]); else if (S.ck.includes("under") && b) E.setBad([...cells.keys()].filter((k) => { const [x, y, z] = p3(k); return y > 0 && !cells.has(k3(x, y - 1, z)); })); else if (S.mirror && b) E.setBad([...cells].filter(([k, c]) => S.ans.get(k) !== c).map((q) => q[0]));
  const w = $("#wakeBtn"), all = b && G.occ.size === G.n; if (b) E.setLayer(G.L, G.mode !== "turn" && !all); w.hidden = !all; w.className = j.ok ? "ok" : ""; w.textContent = t(j.ok ? "wake" : "wakeNo"); if (all && set.coachHide !== 1) $("#coach").hidden = false; G.ok = j.ok; $("[data-a=undo]") && ($("[data-a=undo]").disabled = !G.hist.length); layoutSoon();
}
/* ---------- 깨우기 ---------- */
function wake() {
  if (!G || G.ph !== "build" || G.occ.size < G.n) return; const S = G.S, j = R.judge(S, G.occ); if (!j.ok) { E.nope(); snd("no"); const f = j.list.find((q) => !q[1])[0]; coach(t("ck")[f] + "?"); $(`[data-ck="${f}"]`)?.animate?.([{ transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }], { duration: 160, iterations: 2 }); return; }
  G.ph = "wake"; coach(""); $("#dock").hidden = $("#topBtn").hidden = $("#lay").hidden = $("#wakeBtn").hidden = true; E.setCursor(null); E.setMirror(null); E.setTray(false); E.setGhost(null); E.setBad([]); E.setLayer(99, false); snd("wind"); if (S.coins) snd("coin"); layout(); const mv = S.mv || TOYS[S.to]?.mv || "hop", me = G; E.look(S.wall ? Math.PI : -0.45, S.wall ? 0.5 : 0.42);
  E.after(0.75, () => { if (G !== me) return; E.wake(mv, S.wall ? { tunnel: 1 } : {}); snd("box", { i: Math.max(0, stageNo(S.id)) }); if (mv === "drive") snd("toot"); }); const wait = S.wall ? 6.4 : 3.1;
  const st = 1 + (G.hints ? 0 : 1) + (G.cut <= S.slack ? 1 : 0); G.st = S.id === "free" ? 0 : st; const cells = pack(G.occ); if (stageNo(S.id) >= 0) { G.first = !sv.stars[S.id]; sv.stars[S.id] = Math.max(sv.stars[S.id] || 0, st); sv.builds[S.to] = cells; for (const f of [S.from, S.via]) if (f && !sv.builds[f]) sv.builds[f] = pack(R.cellsOf(TOYS[f].L)); } if (S.id === "daily") sv.daily = { [S.day]: Math.max(sv.daily[S.day] || 0, st) }; keep();
  E.after(wait, () => { if (G === me) result(); });
}
function result() {
  const S = G.S, i = stageNo(S.id), el = $("#result"), free = S.id === "free", last = i === STAGES.length - 1; if (S.wall) { E.setWall(null); E.look(-0.5, 0.42); } G.ph = "done"; if (!free) for (let k = 0; k < G.st; k++) E.after(0.15 + k * 0.2, () => snd("star", { i: k }));
  const nm = toyName(S), g = [[1, t("s1")], [!G.hints, t("s2")], [G.cut <= S.slack, t("s3", { m: S.slack, n: G.cut })]];
  el.innerHTML = `<h2>${G.o.ex ? `<span class="ex">${t("aiEx")}</span> ` : ""}${esc(free ? t("freeName") : t("rT", { t: nm }))}</h2><div class="ba"><canvas width="300" height="230"></canvas><span>→</span><canvas width="300" height="230"></canvas></div><p class="same">${t("rSame", { n: G.n })}</p>${free ? `<div id="nameBox"><label>${t("nameIt")}<input id="nmIn" maxlength="24" placeholder="${t("namePh")}"></label><p id="nmLine" class="note" hidden></p></div>` : `<ul class="goals">${g.map(([ok, x]) => `<li class="${ok ? "ok" : ""}">${x}</li>`).join("")}</ul>`}${free ? "" : `<p class="note">${t("note")[S.id]}</p>`}<div class="row">${free ? `<button class="plain" id="rAi">${t("aiName")}</button><button class="plain" id="rPng">${t("png")}</button><button class="primary" id="rKeep">${t("keep")}</button>` : `<button class="plain" id="rBack">${t("list")}</button><button class="plain" id="rAgain">${t("again")}</button>${i >= 0 ? `<button class="primary" id="rNext">${t(last ? "toEnd" : "next")}</button>` : `<button class="primary" id="rKeep">${t("keep")}</button>`}`}</div>`;
  const [a, b] = $$(".ba canvas", el); iso(a, G.S.via ? S.start : G.startCells, { sym: set.sym }); iso(b, G.occ, { sym: set.sym }); el.hidden = false; document.body.classList.add("fin"); layout();
  const on = (q, f) => { const e = $(q, el); if (e) e.onclick = f; }; on("#rBack", home); on("#rAgain", () => begin(S, G.o)); on("#rNext", () => (last ? ending() : begin(R.prep(STAGES[i + 1])))); on("#rKeep", () => { sv.mine.unshift({ n: ($("#nmIn")?.value.trim() || (free ? "" : nm)).slice(0, 24), c: pack(G.occ), l: G.line || "", x: G.ex || G.o.ex ? 1 : 0 }); sv.mine.length = Math.min(sv.mine.length, 12); keep(); toast(t("kept")); home(); $("#mineT").scrollIntoView({ block: "center" }); }); on("#rPng", () => png(G.occ, $("#nmIn").value.trim() || t("mineDef"), G.ex)); on("#rAi", nameAI);
}
/* ---------- 결말 ---------- */
function ending() { G = null; $("#play").hidden = true; $("#ending").hidden = false; $("#menu").hidden = true; document.body.classList.add("playing"); sv.end = 1; keep(); let p = 0; layout(true); E.parade(DEX.map((k) => { const c = sv.builds[k] ? unpack(sv.builds[k]) : R.cellsOf(TOYS[k].L); return { cells: c, dim: R.dimsOf(TOYS[k].L), mv: TOYS[k].mv === "launch" ? "swim" : TOYS[k].mv }; })); layout(true); snd("end"); const show = () => { $("#enP").innerHTML = (DEX.some((k) => !sv.builds[k]) ? `<span class="ex">${t("enEx")}</span><br>` : "") + t(["en1", "en2", "en3"][p]); $("#enBtn").textContent = t(p < 2 ? "enNext" : "enGo"); }; show(); $("#enBtn").onclick = () => { if (p < 2) { p++; snd("layer", { i: p }); show(); } else { E.endParade(); free("A"); } }; }
/* ---------- 내 맘대로 · 오늘의 꾸러미 · 주문 ---------- */
const FROM = { A: "duck", B: "whale", C: "flower" };
function free(b) { const from = FROM[b], start = R.cellsOf(TOYS[from].L); begin({ id: "free", from, box: b, start, sdim: R.dimsOf(TOYS[from].L), dim: [7, 8, 7], need: BOX[b], ck: ["link"], gh: new Map(), sh: {}, slack: 99, mv: "hop" }); }
const day = () => { const d = new Date(); return Q.get("day") || d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() + ""; };
const daily = () => begin({ ...R.prep(R.makeDaily(+day())), day: day() });
async function order(e) {
  e.preventDefault(); const q = $("#aiIn").value.trim(), out = $("#aiOut"); if (!q) return toast(t("aiEmpty")); const btn = $("#aiBtn"); btn.disabled = true; btn.textContent = t("aiBusy");
  try {
    if (DEMO || !C.key) { await new Promise((r) => setTimeout(r, 500)); const s = SAMPLES.find((x) => x.ko === q || x.en === q) || SAMPLES.find((x) => x.box === box) || SAMPLES[0]; box = s.box; freeSeg(); $("#aiIn").value = L(s); plan = { box: s.box, name: L(s.name), line: L(s.line), mv: s.mv, ...R.fitPlan(s.L, BOX[s.box]), ex: 1 }; }
    else {
      const n = BOX[box], j = await gemini(`You design voxel toys. Request: "${q}". Use EXACTLY these blocks, none left over: ${KEYS.filter((k) => n[k]).map((k) => `${n[k]} of ${k} (${COL[k].en})`).join(", ")}. Total ${R.total(n)}. Grid: 7 wide, 7 deep, up to 8 tall. Return layers from the bottom up; each layer is a list of rows from back to front; each row is a string where "." is empty and letters are blocks. The toy faces the front (last rows), looks like the request from a 3/4 view, every block touches another face to face in one piece, and the bottom layer is not empty. Original design only, no existing characters or brands. name: a short toy name, line: one playful sentence about it, both in ${langName()}. move: how it moves when alive.`,
        { type: "OBJECT", properties: { name: { type: "STRING" }, line: { type: "STRING" }, move: { type: "STRING", enum: ["waddle", "stomp", "drive", "sway", "march", "swim", "hop", "slide", "flutter"] }, layers: { type: "ARRAY", items: { type: "ARRAY", items: { type: "STRING" } } } }, required: ["name", "line", "move", "layers"] }, { temperature: 0.8 });
      const f = R.fitPlan(j.layers, n); if (f.err) throw new Error(t("aiErr", { e: f.err })); plan = { box, name: String(j.name).slice(0, 24), line: String(j.line).slice(0, 90), mv: ["waddle", "stomp", "drive", "sway", "march", "swim", "hop", "slide", "flutter"].includes(j.move) ? j.move : "hop", ...f, ex: 0 };
    }
    showPlan();
  } catch (x) { out.innerHTML = `<p class="hl">${esc(x.message)}</p>`; }
  btn.disabled = false; btn.textContent = t("aiGo");
}
function showPlan() { const p = plan; if (!p) return; $("#aiOut").innerHTML = `<div class="plan"><canvas width="440" height="400"></canvas><div>${p.ex ? `<span class="ex">${t("aiEx")}</span>` : ""}<h3 style="margin-top:6px">${esc(p.name)}</h3><p>${esc(p.line)}</p><p class="hl">${p.fixed ? t("aiFix", { n: p.fixed }) : t("aiOk")}</p><div class="row"><button class="primary" id="plA">${t("aiAuto")}</button><button class="plain" id="plB">${t("aiSelf")}</button></div></div></div>`; iso($("#aiOut canvas"), p.cells, { sym: set.sym }); const go = (auto) => { const S = R.prep({ id: "order", L: R.toL(p.cells, dimOf(p.cells)), from: FROM[p.box], ck: ["match"], ghost: "color", mv: p.mv, slack: 14, name: p.name }); S.name = p.name; begin(S, { auto, ex: p.ex }); }; $("#plA").onclick = () => go(1); $("#plB").onclick = () => go(0); }
async function nameAI() {
  const b = $("#rAi"), put = (n, l, ex) => { $("#nmIn").value = n; const e = $("#nmLine"); e.hidden = false; e.innerHTML = (ex ? `<span class="ex">${t("aiEx")}</span> ` : "") + esc(l); G.line = l; G.ex = ex; }; b.disabled = true;
  try { if (DEMO || !C.key) put(...(C.lang === "ko" ? ["꼭대기 탐험가", "가장 높은 곳에서 간식을 찾는 중이에요."] : ["Summit Explorer", "Looking for snacks at the highest point."]), 1); else { const j = await gemini(`A child built this voxel toy. Layers from the bottom up, rows back to front, letters are colours (${KEYS.map((k) => k + "=" + COL[k].en).join(", ")}): ${JSON.stringify(R.toL(G.occ, dimOf(G.occ)))}. Guess what it looks like. Give an original playful name (max 14 characters) and one short sentence about it, in ${langName()}. No existing characters or brands.`, { type: "OBJECT", properties: { name: { type: "STRING" }, line: { type: "STRING" } }, required: ["name", "line"] }); put(String(j.name).slice(0, 24), String(j.line).slice(0, 90), 0); } } catch (x) { toast(t("fail") + ": " + x.message, 4000); } b.disabled = false;
}
function png(cells, name, ex) { const cv = document.createElement("canvas"); cv.width = cv.height = 1200; const g = cv.getContext("2d"); g.fillStyle = "#a9c6ee"; g.fillRect(0, 0, 1200, 1200); g.fillStyle = "#e2a76e"; g.fillRect(0, 860, 1200, 340); g.fillStyle = "#4f6bb8"; g.beginPath(); g.ellipse(600, 860, 520, 150, 0, 0, 7); g.fill(); g.fillStyle = "#e9eef9"; g.beginPath(); g.ellipse(600, 860, 480, 134, 0, 0, 7); g.fill(); iso(cv, cells, { sym: set.sym, box: [150, 90, 900, 850], pad: 0.05 }); g.fillStyle = "#26304f"; g.textAlign = "center"; g.font = '72px "Bagel Fat One","Malgun Gothic",sans-serif'; g.fillText(name, 600, 1096, 1080); g.font = '700 28px Pretendard,"Malgun Gothic",sans-serif'; g.fillText(t("rSame", { n: cells.size }) + (ex ? " · " + t("aiEx") : ""), 600, 1150); const a = document.createElement("a"); a.download = "voxel-toy.png"; a.href = cv.toDataURL("image/png"); a.click(); toast(t("saved2")); }

/* ---------- 처음 화면 ---------- */
function home() { G = null; E.flush(); E.endParade(); $("#play").hidden = $("#ending").hidden = true; $("#menu").hidden = false; document.body.classList.remove("playing", "fin"); menu(); attract(); }
const starTxt = (n) => `<span class="stars" aria-label="${n}/3">${"★".repeat(n)}<i>${"★".repeat(3 - n)}</i></span>`;
function menu() {
  const next = STAGES.findIndex((s) => !sv.stars[s.id]); $("#startBtn").textContent = next === 0 ? t("start0") : next < 0 ? t("startE") : t("startN", { n: next + 1 }); $("#startBtn").onclick = (e) => { e.stopPropagation(); begin(R.prep(STAGES[Math.max(0, next)])); };
  $("#stages").innerHTML = CHAP.map((a, i) => `<h3>${t("chap")[i]}</h3><div class="shelf">${STAGES.slice(a, CHAP[i + 1] ?? 99).map((s, k) => { const n = a + k, st = sv.stars[s.id] || 0, op = opened(n); return `<button class="card" data-n="${n}" ${op ? "" : "disabled"}><span class="pic"><canvas width="220" height="184" data-t="${s.from}"></canvas><span>→</span>${st ? `<canvas width="220" height="184" data-t="${s.to}"></canvas>` : `<span class="q">?</span>`}</span><b>${n + 1}. ${t("st")[s.id][0]}</b><small>${op ? t("st")[s.id][1] : t("locked")}</small>${st ? starTxt(st) : ""}</button>`; }).join("")}</div>`).join("");
  const cellsOf = (k) => (sv.builds[k] ? unpack(sv.builds[k]) : R.cellsOf(TOYS[k].L)); $$("#stages canvas").forEach((c) => iso(c, cellsOf(c.dataset.t), { sym: set.sym, dim: c.closest(".card").disabled ? 0.45 : 1 })); $$("#stages .card").forEach((b) => (b.onclick = () => begin(R.prep(STAGES[+b.dataset.n]))));
  const ds = sv.daily[day()]; $("#dailyS").innerHTML = ds ? t("dailyYes", { s: starTxt(ds) }) : t("dailyNo"); $("#dailyBtn").onclick = daily; freeSeg(); $("#freeBtn").onclick = () => free(box); $("#aiIn").placeholder = t("aiPh"); if (DEMO && !$("#aiIn").value) $("#aiIn").value = L(SAMPLES[0]); $("#aiBtn").textContent = t("aiGo"); showPlan();
  const got = DEX.filter((k) => sv.builds[k]); $("#dexN").textContent = `${got.length} / ${DEX.length}`; $("#dex").innerHTML = DEX.map((k) => (sv.builds[k] ? `<div class="toy"><canvas width="240" height="208" data-t="${k}"></canvas>${L(TOYS[k])}</div>` : `<div class="toy un"><div class="q">?</div>${t("chap")["ABC".indexOf(TOYS[k].box)].split(" · ")[0]}</div>`)).join(""); $$("#dex canvas").forEach((c) => iso(c, cellsOf(c.dataset.t), { sym: set.sym }));
  $("#mine").innerHTML = sv.mine.length ? sv.mine.map((m, i) => `<div class="toy"><canvas width="240" height="208"></canvas>${m.x ? `<span class="ex">${t("aiEx")}</span> ` : ""}${esc(m.n || t("mineDef"))}<small>${esc(m.l)}</small><div class="row"><button data-i="${i}" data-d="0">${t("png")}</button><button data-i="${i}" data-d="1">${t("del")}</button></div></div>`).join("") : `<p>${t("mineNo")}</p>`; $$("#mine canvas").forEach((c, i) => iso(c, unpack(sv.mine[i].c), { sym: set.sym })); $$("#mine button").forEach((b) => (b.onclick = () => { const m = sv.mine[+b.dataset.i]; if (b.dataset.d === "1") { sv.mine.splice(+b.dataset.i, 1); keep(); menu(); } else png(unpack(m.c), m.n || t("mineDef"), m.x); }));
}
function freeSeg() { $("#freeBox").innerHTML = ["A", "B", "C"].map((b) => `<button data-b="${b}" aria-pressed="${b === box}">${t("box" + b)}</button>`).join(""); $$("#freeBox button").forEach((b) => (b.onclick = () => { box = b.dataset.b; freeSeg(); })); }
/** 첫 화면: 장난감이 스스로 부서졌다가 다음 장난감이 된다 */
const LOOP = ["duck", "dino", "car", "giraffe", "robot"];
function attract() { const me = ++heroOn; hero = 0; E.setWall(null); E.setMirror(null); E.load(R.cellsOf(TOYS.duck.L), R.dimsOf(TOYS.duck.L)); E.setTray(true); E.look(-0.5, 0.44, true); layout(true); cap(); heroNext(me, 1.6); }
function cap() { const a = L(TOYS[LOOP[hero % 5]]), b = L(TOYS[LOOP[(hero + 1) % 5]]); $("#heroCap").textContent = C.lang === "ko" ? `${josa(a, "이", "가")} ${ro(b)}. 블록 30개 그대로` : t("heroCap", { a, b: b.toLowerCase(), n: 30 }); }
function heroNext(me, w) { E.wake(TOYS[LOOP[hero % 5]].mv === "drive" ? "sway" : TOYS[LOOP[hero % 5]].mv); E.after(w, () => { if (me === heroOn && menuOn()) heroGo(me); }); }
function heroGo(me) { cap(); G = null; const n = LOOP[(hero + 1) % 5]; heroGo.busy = 1; E.shatter(null, () => { if (me !== heroOn) return; E.assemble(R.cellsOf(TOYS[n].L), R.dimsOf(TOYS[n].L), () => { if (me !== heroOn) return; hero++; heroGo.busy = 0; heroNext(me, 2.6); }, 0.045); }); }
$("#hero").addEventListener("click", (e) => { if (e.target.closest("button") || heroGo.busy) return; E.flush(); heroGo(heroOn); });

/* ---------- 배치 ---------- */
function layout(snap) {
  const W = innerWidth, H = innerHeight, port = W < H || (W / H <= 1.3 && H > 500), wide = port && W > 700; let r; const box = (s) => { const e = $(s), q = e.getBoundingClientRect(); return e.hidden || !q.width ? null : q; };
  if (menuOn()) r = port ? { x: 8, y: 58, w: W - 16, h: Math.max(180, ($(".sign").getBoundingClientRect().top + $("#menu").scrollTop - 74)) } : { x: W * 0.46, y: 50, w: W * 0.52, h: H - 66 };
  else if (!$("#ending").hidden) r = { x: 8, y: 8, w: W - 16, h: H - $(".et").offsetHeight - 40 };
  else { const g = box("#goal") || { bottom: 6, right: 8 }, d = $("#dock").hidden ? null : box("#dock"), z = $("#result").hidden ? null : box("#result"), l = $("#lay").hidden ? null : box("#lay"); if (port) { if (d) document.documentElement.style.setProperty("--dk", d.height + "px"); else document.documentElement.style.setProperty("--dk", "20px"); const top = wide ? 54 : g.bottom + 4, bot = z && !wide ? z.top : d ? d.top : H - 60, x0 = wide ? g.right + 4 : 4; r = { x: x0, y: top, w: (z && wide ? z.left : l ? l.left : W) - x0 - 4, h: Math.max(120, bot - top - (d ? 44 : 6)) }; } else { const x = g.right + 6, x1 = z ? z.left : l ? l.left : W - 12, small = H < 500; r = { x, y: small ? 34 : 56, w: Math.max(160, x1 - x - 6), h: H - (small ? 38 : 64) }; } }
  E.setRect(r, W, H, snap);
}
let lt = 0; const layoutSoon = () => { if (lt) return; lt = 1; requestAnimationFrame(() => { lt = 0; const g = $("#goal").offsetHeight + "x" + $("#dock").offsetHeight; if (g !== layoutSoon.g) { layoutSoon.g = g; layout(); } }); };
addEventListener("resize", () => { layout(true); });

// 마우스로 누른 단추에 초점이 남으면 Space가 놓기 대신 단추를 다시 누른다 → 초점을 거둔다(키보드로 누른 때는 그대로)
$("#play").addEventListener("click", (e) => { if (e.detail > 0) e.target.closest("button")?.blur(); });
$("#menu").addEventListener("scroll", (e) => document.body.classList.toggle("scrolled", e.target.scrollTop > innerHeight * 0.5), { passive: true });
/* ---------- 입력: 손가락·마우스 ---------- */
const cv = $("#cv"); let drag = null; const ptrs = new Map();
/** 화면 점 → 놓을 칸 또는 이미 있는 블록 */
function pick(x, y) {
  const r = E.ray(x, y), l = G.L; let occ = null, ot = 1e9, gh = null, gt = 1e9; for (const k of G.occ.keys()) { const c = p3(k); if (c[1] > l && G.mode !== "turn") continue; const q = E.rayBox(r, c); if (q !== null && q < ot) { ot = q; occ = k; } }
  if (G.S.ghost) for (const k of G.S.gh.keys()) { const c = p3(k); if (c[1] !== l || G.occ.has(k)) continue; const q = E.rayBox(r, c); if (q !== null && q < gt) { gt = q; gh = k; } }
  const tp = (l - r.o[1]) / r.d[1], cell = [Math.floor(r.o[0] + r.d[0] * tp), l, Math.floor(r.o[2] + r.d[2] * tp)], pl = tp > 0 && inb(cell) ? k3(...cell) : null; return { occ, ot, gh, gt, pl, tp };
}
function target(x, y) { const p = pick(x, y); if (G.mode === "cut") return p.occ ? { cut: p.occ } : null; if (p.gh && p.gt <= p.ot) return { put: p.gh }; if (fullGhost()) return p.occ ? { on: p.occ } : null; if (p.occ && p.ot < p.tp - 1e-4) return { on: p.occ }; if (p.pl) return G.occ.has(p.pl) ? { on: p.pl } : { put: p.pl }; return p.occ ? { on: p.occ } : null; }
function stroke(x, y, first) {
  const q = target(x, y); if (!q) return !first ? null : false; if (q.cut) { const l = p3(q.cut)[1]; if (first) drag.l = l; if (l === drag.l) cut(q.cut); return true; }
  if (q.put) { if (q.put === drag.k) return true; drag.k = q.put; put(q.put, !first); return true; }
  if (q.on && first) { drag.on = q.on; return true; } return true;
}
cv.addEventListener("pointerdown", (e) => { if (!G) return; cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size > 1) { if (drag?.kind === "stroke") { endOp(); } drag = { kind: "turn", x: e.clientX, y: e.clientY, id: e.pointerId, m: 99 }; return; } G.showCur = false; drag = { kind: "turn", x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, id: e.pointerId, m: 0 }; if (G.ph === "build" && G.mode !== "turn" && e.button === 0) { drag.kind = "stroke"; startOp(); if (stroke(e.clientX, e.clientY, true) === false) { drag.kind = "turn"; G.op = null; } } });
cv.addEventListener("pointermove", (e) => {
  if (!G) return; if (!drag) { if (G.ph === "build" && e.pointerType === "mouse" && G.mode !== "turn") hover(e.clientX, e.clientY); return; } if (e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m += Math.abs(dx) + Math.abs(dy);
  if (drag.kind === "turn") { if (drag.m > 5) E.spin(dx * 0.0095, dy * 0.006); } else { if (drag.on && drag.m > 8) drag.on = null; const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 9)); for (let i = 1; i <= n; i++) stroke(drag.x + (dx * i) / n, drag.y + (dy * i) / n, false); if (e.pointerType === "mouse") E.setCursor(null); } drag.x = e.clientX; drag.y = e.clientY;
});
const upEv = (e) => { ptrs.delete(e.pointerId); if (!drag || !G || e.pointerId !== drag.id) return; const d = drag; drag = null; if (d.kind === "turn") { if (d.m < 8 && G.ph === "toy" && e.type === "pointerup") { smash(E.worldOf(e.clientX, e.clientY)); } return; } if (d.on && G.mode === "put" && e.type === "pointerup") { const [x, y, z] = p3(d.on), k = k3(x, y + 1, z); if (y + 1 < G.S.dim[1] && !G.occ.has(k) && (!fullGhost() || G.S.gh.has(k))) { if (y + 1 !== G.L) setLayer(y + 1); put(k); } } endOp(); if (G.auto) { const n = G.auto - 1; G.auto = 0; setLayer(n); } refresh(); };
cv.addEventListener("pointerup", upEv); cv.addEventListener("pointercancel", upEv); cv.addEventListener("contextmenu", (e) => e.preventDefault()); cv.addEventListener("pointerleave", () => { if (G && !G.showCur) E.setCursor(null); });
cv.addEventListener("wheel", (e) => { if (G?.ph === "build") { e.preventDefault(); if (Math.abs((cv.w = (cv.w || 0) + e.deltaY)) > 60) { setLayer(G.L - Math.sign(cv.w)); cv.w = 0; } } }, { passive: false });
function hover(x, y) { const q = target(x, y); if (!q) return E.setCursor(null); if (q.cut) return E.setCursor(q.cut, null); if (q.put) { const c = G.S.auto ? G.S.gh.get(q.put) : G.col; E.setCursor(q.put, canPut(q.put, c) === true ? c : null); } else E.setCursor(null); }
function curShow() { if (!G || G.ph !== "build") return; if (!G.showCur) return E.setCursor(null); const k = k3(G.cur[0], G.L, G.cur[1]), c = G.S.auto ? G.S.gh.get(k) || G.col : G.col; E.setCursor(k, G.mode === "put" && canPut(k, c) === true ? c : null); }
/** 화면 기준 방향으로 커서를 옮긴다(판이 돌아가 있어도 위는 위) */
function curMove(sx, sz) { if (G?.ph !== "build") return; if (G.showCur) { const a = -E.yaw(), x = sx * Math.cos(a) + sz * Math.sin(a), z = -sx * Math.sin(a) + sz * Math.cos(a), d = Math.abs(x) >= Math.abs(z) ? [Math.sign(x), 0] : [0, Math.sign(z)]; G.cur = [Math.max(0, Math.min(G.S.dim[0] - 1, G.cur[0] + d[0])), Math.max(0, Math.min(G.S.dim[2] - 1, G.cur[1] + d[1]))]; } G.showCur = true; snd("tick"); curShow(); }
function act() { if (G?.ph !== "build") return; if (!G.showCur) { G.showCur = true; return curShow(); } const k = k3(G.cur[0], G.L, G.cur[1]); startOp(); if (G.mode === "cut" || (G.mode === "put" && G.occ.has(k))) { if (G.mode === "cut") cut(k); else { const u = k3(G.cur[0], G.L + 1, G.cur[1]); if (G.L + 1 < G.S.dim[1] && !G.occ.has(u)) { setLayer(G.L + 1); put(u); } } } else { if (G.mode === "turn") mode("put"); put(k); } endOp(); refresh(); curShow(); }
function padBtn(b) { const p = b.dataset.p, go = () => ({ l: () => E.quarter(-1), r: () => E.quarter(1), U: () => curMove(0, -1), D: () => curMove(0, 1), L: () => curMove(-1, 0), R: () => curMove(1, 0), "+": () => { setLayer(G.L + 1); snd("tick"); }, "-": () => { setLayer(G.L - 1); snd("tick"); }, go: act }[p]()); let h = 0; const off = () => { clearTimeout(h); clearInterval(h); b.classList.remove("dn"); }; b.onpointerdown = (e) => { e.preventDefault(); off(); b.classList.add("dn"); go(); if ("UDLR".includes(p)) h = setTimeout(() => (h = setInterval(go, 130)), 380); }; b.onpointerup = b.onpointercancel = b.onpointerleave = off; b.onclick = (e) => { if (e.detail === 0) go(); }; b.oncontextmenu = (e) => e.preventDefault(); }
{ const el = $("#lay"); let on = false; const pickL = (e) => { const r = $("#layT").getBoundingClientRect(), n = G.S.dim[1], l = Math.floor(((r.bottom - e.clientY) / r.height) * n); if (l !== G.L) { setLayer(l); snd("tick"); } }; el.onpointerdown = (e) => { if (!G) return; on = true; el.setPointerCapture(e.pointerId); pickL(e); }; el.onpointermove = (e) => on && pickL(e); el.onpointerup = el.onpointercancel = () => (on = false); }
const topView = () => { if (G?.ph !== "build") return; const up = E.debug.view.tp < 1.2; E.look(null, up ? 1.45 : 0.74); snd("tick"); $("#topBtn").setAttribute("aria-pressed", up); }; $("#topBtn").onclick = topView; $("#wakeBtn").onclick = wake; $("#hitBtn").onclick = () => smash(null); $("#backBtn").onclick = home; $("#homeBtn").onclick = () => $("#menu").scrollTo({ top: 0, behavior: "smooth" });
addEventListener("keydown", (e) => {
  if (!G || $("dialog[open]") || /INPUT|SELECT/.test(e.target.tagName)) return; const k = e.key, kk = k.toLowerCase(); if (k === "Escape") return home(); if (G.ph === "toy" && (k === " " || k === "Enter")) { e.preventDefault(); return smash(null); } if (G.ph !== "build" || (e.target.tagName === "BUTTON" && (k === " " || k === "Enter"))) return;
  const m = { ArrowLeft: () => curMove(-1, 0), ArrowRight: () => curMove(1, 0), ArrowUp: () => curMove(0, -1), ArrowDown: () => curMove(0, 1), w: () => setLayer(G.L + 1), s: () => setLayer(G.L - 1), " ": act, x: () => { const p = k3(G.cur[0], G.L, G.cur[1]); startOp(); cut(p); endOp(); refresh(); curShow(); }, q: () => E.quarter(-1), e: () => E.quarter(1), z: undo, v: topView, h: hint, Enter: wake }[k.length > 1 ? k : kk]; if (m) { e.preventDefault(); m(); } else if (/[1-6]/.test(k)) $$("#pal button")[+k - 1]?.click();
});

/* ---------- 설정 ---------- */
function setRows() { $("#setRows").innerHTML = [["sym", "sSym"], ["calm", "sCalm"], ["light", "sLight"], ["pad", "sPad"]].map(([k, n]) => `<div class="sr"><div><b>${t(n)}</b><small>${t(n + "D")}</small></div><button type="button" data-k="${k}" aria-pressed="${!!set[k]}">${t(set[k] ? "on" : "off")}</button></div>`).join("") + `<div class="sr"><div><b>${t("reset")}</b></div><button type="button" id="rst">${t("reset")}</button></div>`; $$("#setRows [data-k]").forEach((b) => (b.onclick = () => { const k = b.dataset.k; set[k] = set[k] ? 0 : 1; apply(); if (k === "sym") { E.retex(); if (G) { buildHud(); refresh(); } } if (k === "light") E.setLight(); if (k === "pad") layout(); setRows(); if (!G) menu(); })); $("#rst").onclick = () => { if (confirm(t("resetQ"))) { Object.assign(sv, { stars: {}, builds: {}, mine: [], daily: {}, end: 0 }); keep(); $("#setDlg").close(); home(); } }; }
$("#setBtn").onclick = () => { setRows(); $("#setDlg").showModal(); }; $("#aiForm").onsubmit = order;
setupChrome({ onLang: () => { menu(); cap(); texts(); document.title = C.lang === "ko" ? "복셀 장난감 상자 — 부순 블록 그대로 다른 장난감을 만드는 3D 퍼즐" : "Voxel Toy Box — break a toy, build another from the same blocks"; }, onSound: audio });
apply(); if (set.sym) E.retex(); if (set.light) E.setLight();
if (Q.get("stage")) { menu(); begin(R.prep(STAGES[Math.max(0, Math.min(13, Q.get("stage") - 1))])); } else home();
document.fonts?.load('20px "Bagel Fat One"', "앞").then(() => { E.label(t("front")); layout(true); }).catch(() => {});
let last = performance.now(), told = 0; function loop(n) { const dt = Math.min(0.05, Math.max(0, (n - last) / 1000)); last = n; if (!(menuOn() && $("#menu").scrollTop > innerHeight)) E.update(dt); if (!told && !set.light && E.stats.slow() > 0.85) { told = 1; toast(t("slow"), 5000); } requestAnimationFrame(loop); } requestAnimationFrame(loop);
window.__tb = { SAMPLES, get G() { return G; }, sv, set, E, R, STAGES, TOYS, begin: (i) => begin(R.prep(STAGES[i])), smash, wake, home, daily, free, ending, setLayer, mode, layout, target };
