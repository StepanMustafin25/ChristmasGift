import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { EVENTS, rollDie } from "./game";
import { Die, FACE_ANGLE } from "./Die";
import { Confetti, EventIcon, Garland, Snow } from "./decor";
import * as audio from "./audio";

interface Roll { n: number; a: number; b: number }
const KEY = "christmas-gift-dice";
const ROLL_MS = 1700;

function load(): { history: Roll[]; muted: boolean } {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "");
    const history = (s.history as Roll[]).filter((r) => FACE_ANGLE[r.a] && FACE_ANGLE[r.b] && r.n > 0).slice(0, 5);
    return { history, muted: !!s.muted };
  } catch { return { history: [], muted: false }; }
}

/** Добавляет полные обороты и приземляет кубик нужной гранью. */
function spin(prev: [number, number, number], value: number, dir: number): [number, number, number] {
  const [tx, ty] = FACE_ANGLE[value];
  const next = (cur: number, target: number, turns: number) =>
    cur + turns * 360 * dir + ((((target - cur) % 360) + 360) % 360);
  return [next(prev[0], tx, 2), next(prev[1], ty, 3), prev[2] + 360 * dir];
}

function App() {
  const [saved] = useState(load);
  const [history, setHistory] = useState<Roll[]>(saved.history);
  const [muted, setMuted] = useState(saved.muted);
  const [rolling, setRolling] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [party, setParty] = useState(false);
  const last = history[0];
  const [angles, setAngles] = useState<[number, number, number][]>(() => [
    [...FACE_ANGLE[last?.a ?? 5], 0] as [number, number, number],
    [...FACE_ANGLE[last?.b ?? 3], 0] as [number, number, number],
  ]);
  const busy = useRef(false);
  const timer = useRef(0);
  const card = useRef<HTMLElement>(null);

  const sum = last ? last.a + last.b : null;
  const event = sum ? EVENTS[sum] : null;
  const finale = !rolling && sum === 12;
  const count = last?.n ?? 0;

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ history, muted })); } catch { /* без сохранения */ }
    audio.setMuted(muted);
  }, [history, muted]);
  useEffect(() => () => clearTimeout(timer.current), []);

  function roll() {
    if (busy.current || sum === 12 || confirm) return;
    busy.current = true;
    audio.unlock(muted); audio.playRoll();
    const a = rollDie(), b = rollDie();
    setRolling(true);
    setAngles(([x, y]) => [spin(x, a, 1), spin(y, b, -1)]);
    timer.current = window.setTimeout(() => {
      busy.current = false;
      setRolling(false);
      setHistory((h) => [{ n: (h[0]?.n ?? 0) + 1, a, b }, ...h].slice(0, 5));
      if (a + b === 12) setParty(true);
      audio.playResult(a + b === 12);
      requestAnimationFrame(() => card.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
    }, ROLL_MS + 120);
  }

  function reset() {
    clearTimeout(timer.current); busy.current = false;
    setRolling(false); setHistory([]); setParty(false); setConfirm(false);
    scrollTo({ top: 0, behavior: "smooth" });
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setConfirm(false); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className={"app" + (finale ? " finale" : "")}>
      <Snow />
      {party && <Confetti />}
      <div className="relative z-10 mx-auto w-full max-w-5xl py-4">
        <div className="flex items-center justify-between gap-2">
          <span className="chip">Бросков: <b className="tabular-nums">{count}</b></span>
          <div className="flex gap-2">
            <button className="chip tap" aria-pressed={muted} onClick={() => { audio.unlock(!muted); setMuted(!muted); }}>
              {muted ? "Звук выкл." : "Звук вкл."}
            </button>
            <button className="chip tap" disabled={!count && !rolling} onClick={() => setConfirm(true)}>Сброс</button>
          </div>
        </div>

        <header className="mt-4 text-center">
          <p className="text-[11px] font-semibold tracking-[0.38em] text-gold">A LITTLE CHRISTMAS GAME</p>
          <h1 className="title">Christmas Gift Dice</h1>
          <p className="mt-1 text-sm text-cream/75">Бросай кости. Меняй подарки. Лови удачу!</p>
          <Garland />
        </header>

        <main className="mt-3 grid items-start gap-5 lg:grid-cols-2 lg:gap-8">
          <section className="min-w-0 text-center">
            <div className="stage">
              <Die angle={angles[0]} rolling={rolling} delay={0} />
              <Die angle={angles[1]} rolling={rolling} delay={90} />
            </div>
            <div aria-live="polite" className="h-24">
              <div key={rolling ? "r" : count} className="sum">{rolling || !sum ? "—" : sum}</div>
              <p className="text-xs tracking-wide text-cream/65">
                {rolling ? "Кубики катятся…" : last ? `${last.a} + ${last.b}` : "Сумма появится после броска"}
              </p>
            </div>
            {sum === 12 && !rolling
              ? <button className="roll" onClick={() => setConfirm(true)}>НАЧАТЬ НОВУЮ ИГРУ</button>
              : <button className="roll" onClick={roll} disabled={rolling}>{rolling ? "БРОСАЕМ…" : "БРОСИТЬ КУБИКИ"}</button>}
          </section>

          <div className="min-w-0">
            <article ref={card} key={rolling ? "wait" : count} className={"card" + (finale ? " card-final" : "")}>
              {rolling || !event ? (
                <div className="py-6">
                  <div className="medal"><EventIcon name="gift" /></div>
                  <h2 className="card-title">{rolling ? "Что же выпадет?" : "Всё готово к игре"}</h2>
                  <p className="mt-2 text-base opacity-75">{rolling ? "Держите подарки крепче!" : "Возьмите подарки и бросайте кубики."}</p>
                </div>
              ) : (
                <>
                  {finale && <p className="merry">MERRY CHRISTMAS!</p>}
                  <div className="medal"><EventIcon name={event.icon} /></div>
                  <p className="mt-3 text-sm font-semibold opacity-70">Выпало {sum}</p>
                  <h2 className="card-title">{event.title}</h2>
                  <p className="mx-auto mt-3 max-w-sm text-balance text-xl font-semibold leading-snug">{event.action}</p>
                  {finale
                    ? <p className="mt-4 text-sm opacity-80">Игра окончена за {count} {plural(count)}. С наступающим!</p>
                    : <button className="again" onClick={roll}>Бросить ещё раз</button>}
                </>
              )}
            </article>

            <section className="panel mt-4">
              <h3 className="font-display text-2xl font-bold text-gold">Последние броски</h3>
              {history.length === 0 ? <p className="mt-2 text-sm text-cream/65">Здесь появятся пять последних бросков.</p> : (
                <ol className="mt-1">
                  {history.map((r) => (
                    <li key={r.n} className="row">
                      <span className="w-8 text-xs tabular-nums text-cream/55">№{r.n}</span>
                      <span className="badge">{r.a + r.b}</span>
                      <span className="min-w-0 flex-1 text-sm">{EVENTS[r.a + r.b].title}</span>
                      <span className="text-xs tabular-nums text-cream/55">{r.a}+{r.b}</span>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </main>
      </div>

      {confirm && (
        <div className="fixed inset-0 z-30 grid place-items-center bg-black/60 p-5 backdrop-blur-sm" onClick={() => setConfirm(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="rt" className="dialog" onClick={(e) => e.stopPropagation()}>
            <h2 id="rt" className="font-display text-3xl font-bold">Начать заново?</h2>
            <p className="mt-2 text-sm opacity-75">Счётчик и история бросков обнулятся.</p>
            <div className="mt-5 grid gap-2">
              <button className="btn bg-wine text-cream" onClick={reset}>Да, сбросить игру</button>
              <button autoFocus className="btn border border-wine/30" onClick={() => setConfirm(false)}>Продолжить играть</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function plural(n: number) {
  const d = n % 10, h = n % 100;
  return d === 1 && h !== 11 ? "бросок" : d >= 2 && d <= 4 && (h < 12 || h > 14) ? "броска" : "бросков";
}

createRoot(document.getElementById("root")!).render(<App />);
