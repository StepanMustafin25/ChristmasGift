let ctx: AudioContext | null = null;
let out: GainNode | null = null;

/** Вызывается только из обработчика нажатия — так браузер разрешает звук. */
export function unlock(muted: boolean) {
  try {
    if (!ctx) { ctx = new AudioContext(); out = ctx.createGain(); out.connect(ctx.destination); }
    if (ctx.state === "suspended") void ctx.resume();
    setMuted(muted);
  } catch { /* звук необязателен */ }
}
export function setMuted(m: boolean) { if (out) out.gain.value = m ? 0 : 1; }

function click(at: number, vol: number) {
  if (!ctx || !out) return;
  const len = Math.floor(ctx.sampleRate * 0.05);
  const b = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
  const s = ctx.createBufferSource(); s.buffer = b;
  const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1200 + Math.random() * 1800; f.Q.value = 1.4;
  const g = ctx.createGain(); g.gain.value = vol;
  s.connect(f).connect(g).connect(out); s.start(at);
}
function bell(freq: number, at: number, vol = 0.14) {
  if (!ctx || !out) return;
  const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.9);
  o.connect(g).connect(out); o.start(at); o.stop(at + 1);
}
export function playRoll() {
  if (!ctx) return;
  let t = ctx.currentTime;
  for (let i = 0; i < 16; i++) { click(t, 0.9 - i * 0.03); t += 0.045 + i * 0.007 + Math.random() * 0.02; }
}
export function playResult(finale: boolean) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const notes = finale ? [523, 659, 784, 1047, 784, 1047, 1319] : [784, 1047];
  notes.forEach((n, i) => bell(n, t + i * (finale ? 0.14 : 0.1)));
}
