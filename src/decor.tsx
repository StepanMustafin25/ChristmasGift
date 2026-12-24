import { useEffect, useRef } from "react";
import type { Icon } from "./game";

export function EventIcon({ name }: { name: Icon }) {
  const p: Record<Icon, React.ReactNode> = {
    gift: <><rect x="8" y="20" width="32" height="21" rx="3" /><path d="M6 14h36v7H6zM24 14v27M24 14c-3-9-14-8-11-2 1 2 6 2 11 2zm0 0c3-9 14-8 11-2-1 2-6 2-11 2z" /></>,
    arrow: <path d="M39 24a15 15 0 1 1-5-11M35 5l0 9-9 0" />,
    boy: <><circle cx="20" cy="28" r="12" /><path d="M29 19 40 8M30 8h10v10" /></>,
    heart: <path d="M24 40C8 30 6 22 8 16c3-8 13-8 16 0 3-8 13-8 16 0 2 6 0 14-16 24z" />,
    star: <path d="m24 6 5.3 11.3 12.2 1.6-9 8.500 2.300 12.200L24 33.6l-10.8 6 2.3-12.200-9-8.500 12.2-1.600z" />,
    snow: <path d="M24 5v38M7.500 14.500l33 19M7.500 33.500l33-19M19 8l5 5 5-5M19 40l5-5 5 5M8 22l6-2-1-7M40 26l-6 2 1 7M8 26l6 2-1 7M40 22l-6-2 1-7" />,
    clover: <path d="M24 23c-12-2-14-16-5-16 4 0 5 4 5 6 0-2 1-6 5-6 9 0 7 14-5 16zm0 0c2-12 16-14 16-5 0 4-4 5-6 5 2 0 6 1 6 5 0 9-14 7-16-5zm0 0c-2 12-16 14-16 5 0-4 4-5 6-5-2 0-6-1-6-5 0-9 14-7 16 5zm0 0c2 8 2 13 8 19" />,
    spiral: <path d="M24 24c3 0 4 5 0 6-6 1-10-6-6-11 5-7 17-4 17 6 0 11-14 17-23 9S6 8 22 6c9-1 17 4 19 11" />,
    tree: <path d="M24 5 13 20h6L9 32h9L11 39h26l-7-7h9L29 20h6zM24 39v6" />,
  };
  return <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{p[name]}</svg>;
}

export function Garland() {
  const needles = [];
  for (let i = 0; i < 17; i++) {
    const x = 8 + i * 7, len = 15 - i * 0.55;
    needles.push(<path key={i} d={`M${x} 20q4 ${-len / 2} ${len} ${-len * 0.8}M${x} 20q4 ${len / 2} ${len} ${len * 0.8}`} />);
  }
  const half = <g stroke="#6f9a80" strokeWidth="1.3" fill="none" strokeLinecap="round">{needles}<path d="M2 20h132" stroke="#D7B66D" /></g>;
  return (
    <svg className="mx-auto mt-2 w-64 max-w-full" viewBox="0 0 320 40" aria-hidden>
      <g transform="translate(140 0) scale(-1 1)">{half}</g>
      <g transform="translate(180 0)">{half}</g>
      <circle cx="152" cy="24" r="6" fill="#793D45" /><circle cx="168" cy="24" r="6" fill="#793D45" />
      <path d="m160 6 3 7 7 .8-5 5 1.4 7.2-6.4-3.6-6.4 3.6 1.4-7.2-5-5 7-.8z" fill="#D7B66D" />
    </svg>
  );
}

const flakes = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 47 + 13) % 100, size: 8 + (i * 7) % 11, dur: 13 + (i * 5) % 14, delay: -((i * 11) % 27), o: 0.15 + ((i * 3) % 5) / 14,
}));
export function Snow() {
  return <div className="snow" aria-hidden>{flakes.map((f, i) => (
    <span key={i} style={{ left: `${f.left}%`, fontSize: f.size, opacity: f.o, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s` }}>❄︎</span>
  ))}</div>;
}

export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = ref.current!, g = c.getContext("2d")!;
    const w = (c.width = innerWidth), h = (c.height = innerHeight);
    const colors = ["#D7B66D", "#F2DDA4", "#B8934A", "#F7F1E5", "#9d5560"];
    const bits = Array.from({ length: 200 }, (_, i) => ({
      x: Math.random() * w, y: -Math.random() * h, vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 3.5,
      s: 5 + Math.random() * 7, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.25, c: colors[i % colors.length],
    }));
    let raf = 0; const t0 = performance.now(); let last = t0;
    const frame = (t: number) => {
      const k = Math.min((t - last) / 16.7, 3); last = t;
      g.clearRect(0, 0, w, h);
      for (const b of bits) {
        b.x += b.vx * k; b.y += b.vy * k; b.a += b.va * k;
        if (b.y > h && t - t0 < 4500) b.y = -10;
        g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.fillStyle = b.c;
        g.fillRect(-b.s / 2, -b.s / 4, b.s, (b.s / 2) * Math.abs(Math.cos(b.a * 1.7)) + 1); g.restore();
      }
      if (t - t0 < 9000) raf = requestAnimationFrame(frame); else g.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-20 h-full w-full" aria-hidden />;
}
