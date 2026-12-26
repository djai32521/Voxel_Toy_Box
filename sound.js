/* sound.js — 나무 블록 부딪히는 소리, 태엽, 오르골 가락을 WebAudio로 합성한다. 음원 파일 없음.
 * 실시간 재생과 영상용 오프라인 렌더가 같은 fx()를 쓴다. */
export function build(ctx, out) {
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -16; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.2; const mk = ctx.createGain(); mk.gain.value = 1.2; lim.connect(mk).connect(out);
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0); let a = 11; for (let i = 0; i < d.length; i++) { a = (a * 16807) % 2147483647; d[i] = (a / 2147483647) * 2 - 1; } return { ctx, lim, buf, k: 0 };
}
const SC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];
const TUNES = [[0, 2, 3, 5, 3, 5, 7], [5, 3, 5, 7, 5, 8, 7], [0, 3, 2, 4, 3, 6, 5], [7, 5, 6, 4, 5, 3, 5]];
export function fx(n, name, t, a = {}) {
  const { ctx, lim, buf } = n, r = () => ((n.k = (n.k * 7 + 3) % 97), n.k / 97);
  const tone = (f, at, d, v, type = "sine", to, rise = 0.004) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + at); if (to) o.frequency.exponentialRampToValueAtTime(to, t + at + d); g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + at + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + at + d); o.connect(g).connect(lim); o.start(t + at); o.stop(t + at + d + 0.03); };
  const hiss = (at, d, v, f, q = 1, to, rise = 0.003) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf; s.loop = true; b.type = "bandpass"; b.frequency.setValueAtTime(f, t + at); if (to) b.frequency.exponentialRampToValueAtTime(to, t + at + d); b.Q.value = q; g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + at + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + at + d); s.connect(b).connect(g).connect(lim); s.start(t + at, r() * 1.5); s.stop(t + at + d + 0.03); };
  const nt = (i, b = 523) => b * 2 ** (SC[Math.min(12, Math.max(0, i))] / 12);
  /* 나무끼리 부딪히는 소리: 짧은 잡음 + 낮고 빨리 죽는 울림 두 개. i = 색, v = 세기 */
  const wood = (at, i, v) => { const f = 330 * 2 ** (SC[i % 8] / 12) * (0.97 + r() * 0.06); hiss(at, 0.03, 0.22 * v, f * 3.1, 1.6); tone(f, at, 0.09, 0.3 * v, "sine", f * 0.82); tone(f * 2.7, at, 0.045, 0.12 * v, "triangle"); };
  if (name === "wood") wood(0, a.i || 0, a.v || 0.8);
  if (name === "crash") { hiss(0, 0.22, 0.3, 900, 0.7, 300); for (let i = 0; i < 7; i++) wood(0.01 + r() * 0.14, Math.floor(r() * 8), 0.7); }
  if (name === "pick") tone(420, 0, 0.09, 0.14, "sine", 760); if (name === "tick") tone(700, 0, 0.05, 0.08, "triangle"); if (name === "no") { tone(190, 0, 0.11, 0.17, "triangle"); tone(165, 0.09, 0.15, 0.17, "triangle"); }
  if (name === "layer") { tone(nt(2 + (a.i || 0)), 0, 0.35, 0.14, "triangle"); tone(nt(4 + (a.i || 0)), 0.08, 0.45, 0.14, "triangle"); }
  if (name === "wind") for (let i = 0; i < 9; i++) { hiss(i * 0.075, 0.03, 0.2, 2300 + (i % 2) * 700, 4); tone(180 + i * 14, i * 0.075, 0.04, 0.1, "square"); }
  if (name === "box") TUNES[(a.i || 0) % 4].forEach((h, i) => { const f = nt(h + 2, 523); tone(f, i * 0.19, 0.9, 0.16, "sine"); tone(f * 3, i * 0.19, 0.25, 0.035, "sine"); tone(f * 5.4, i * 0.19, 0.06, 0.03, "sine"); if (i % 2 === 0) tone(nt([0, 2, 3, 0][i / 2] || 0, 262), i * 0.19, 0.7, 0.1, "triangle"); });
  if (name === "step") { tone(150, 0, 0.09, 0.22, "sine", 90); hiss(0, 0.03, 0.08, 1400, 1.2); } if (name === "toot") for (const [at, d] of [[0, 0.1], [0.15, 0.24]]) { tone(622, at, d, 0.09, "square"); tone(784, at, d, 0.07, "square"); }
  if (name === "star") tone(nt(3 + (a.i || 0) * 2), 0, 0.55, 0.17, "triangle"); if (name === "coin") { tone(1480, 0, 0.12, 0.09, "square"); tone(1976, 0.06, 0.3, 0.08, "square"); }
  if (name === "end") [0, 2, 3, 5, 3, 5, 7, 8, 7, 5, 7, 10].forEach((h, i) => { tone(nt(h, 392), i * 0.22, 1.0, 0.13, "triangle"); tone(nt(h, 1176), i * 0.22, 0.3, 0.03); if (i % 2 === 0) tone(nt([0, 3, 4, 0, 5, 0][i / 2] || 0, 98), i * 0.22, 0.6, 0.16); });
}
