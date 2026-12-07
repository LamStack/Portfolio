"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";

const burst = () => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  confetti({ particleCount: 80, spread: 70, origin: { y: 0.65 }, colors: ["#1f2fff", "#ff3d2e", "#ffffff"] });
};

const read = (k: string) => {
  try {
    const v = localStorage.getItem(k);
    return v ? Number(v) : null;
  } catch {
    return null;
  }
};
const write = (k: string, v: number) => {
  try {
    localStorage.setItem(k, String(v));
  } catch {}
};

/* Reaction */
type Phase = "idle" | "waiting" | "ready" | "early" | "result";

function Reaction() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [ms, setMs] = useState<number | null>(null);
  const [best, setBest] = useState<number | null>(null);
  const t0 = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser storage is only readable after mount
    setBest(read("reaction-best"));
    return () => clearTimeout(timer.current);
  }, []);

  const go = () => {
    if (phase === "waiting") {
      clearTimeout(timer.current);
      setPhase("early");
      return;
    }
    if (phase === "ready") {
      const t = Math.round(performance.now() - t0.current);
      setMs(t);
      setPhase("result");
      if (best === null || t < best) {
        setBest(t);
        write("reaction-best", t);
        burst();
      }
      return;
    }
    setPhase("waiting");
    timer.current = setTimeout(() => {
      t0.current = performance.now();
      setPhase("ready");
    }, 1200 + Math.random() * 2300);
  };

  const label = {
    idle: "Tap to start",
    waiting: "Wait for blue",
    ready: "Tap now",
    early: "Too soon. Tap to try again",
    result: `${ms} ms. Tap to go again`,
  }[phase];

  return (
    <>
      <button type="button" className="reaction" data-phase={phase} onPointerDown={go} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), go())}>
        <span aria-live="polite">{label}</span>
      </button>
      <div className="score">
        <span>
          Last <b>{ms ?? "none"}{ms ? " ms" : ""}</b>
        </span>
        <span>
          Best <b>{best ?? "none"}{best ? " ms" : ""}</b>
        </span>
      </div>
    </>
  );
}

/* Memory */
const PAIRS = ["AI", "C#", "SQL", "Py", "JS", "Pi", "API", "GPU"];
const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

function Memory() {
  const [deck, setDeck] = useState<string[]>(() => [...PAIRS, ...PAIRS]);
  const [up, setUp] = useState<number[]>([]);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const lock = useRef(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- shuffle on the client only to keep server markup stable
    setDeck(shuffle([...PAIRS, ...PAIRS]));
    setBest(read("memory-best"));
  }, []);

  const restart = () => {
    setDeck(shuffle([...PAIRS, ...PAIRS]));
    setUp([]);
    setDone(new Set());
    setMoves(0);
  };

  const flip = (i: number) => {
    if (lock.current || up.includes(i) || done.has(deck[i])) return;
    const next = [...up, i];
    setUp(next);
    if (next.length < 2) return;
    setMoves((m) => m + 1);
    const [a, b] = next;
    if (deck[a] === deck[b]) {
      const d = new Set(done).add(deck[a]);
      setDone(d);
      setUp([]);
      if (d.size === PAIRS.length) {
        const m = moves + 1;
        if (best === null || m < best) {
          setBest(m);
          write("memory-best", m);
        }
        burst();
      }
    } else {
      lock.current = true;
      setTimeout(() => {
        setUp([]);
        lock.current = false;
      }, 750);
    }
  };

  const won = done.size === PAIRS.length;

  return (
    <>
      <p className="status" aria-live="polite">
        {won ? `All pairs in ${moves} moves` : "Find the pairs"}
      </p>
      <div className="memory">
        {deck.map((c, i) => {
          const isUp = up.includes(i) || done.has(c);
          return (
            <button
              key={i}
              type="button"
              className="card"
              data-up={isUp}
              data-done={done.has(c)}
              onClick={() => flip(i)}
              aria-label={isUp ? c : `Card ${i + 1}, face down`}
            >
              <span className="card__inner">
                <span className="card__face card__back" />
                <span className="card__face card__front">{c}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="score">
        <span>
          Moves <b>{moves}</b>
        </span>
        <span>
          Best <b>{best ?? "none"}</b>
        </span>
        <button type="button" className="btn btn--small" onClick={restart}>
          Shuffle
        </button>
      </div>
    </>
  );
}

/* Tic-tac-toe */
type Cell = "X" | "O" | null;
const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];
const winner = (b: Cell[]) => {
  for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { who: b[l[0]]!, line: l };
  return null;
};
const minimax = (b: Cell[], ai: boolean): number => {
  const w = winner(b);
  if (w) return w.who === "O" ? 10 : -10;
  if (b.every(Boolean)) return 0;
  const scores = b.flatMap((c, i) => {
    if (c) return [];
    const n = [...b];
    n[i] = ai ? "O" : "X";
    return [minimax(n, !ai)];
  });
  return ai ? Math.max(...scores) : Math.min(...scores);
};
const aiMove = (b: Cell[]) => {
  const open = b.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
  if (Math.random() < 0.18) return open[Math.floor(Math.random() * open.length)];
  let best = -Infinity;
  let pick = open[0];
  for (const i of open) {
    const n = [...b];
    n[i] = "O";
    const s = minimax(n, false);
    if (s > best) {
      best = s;
      pick = i;
    }
  }
  return pick;
};

const X = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <path d="M8 8l24 24M32 8L8 32" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
  </svg>
);
const O = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="13" stroke="#ff3d2e" strokeWidth="5" fill="none" />
  </svg>
);

function TicTacToe() {
  const [b, setB] = useState<Cell[]>(Array(9).fill(null));
  const [tally, setTally] = useState({ you: 0, ai: 0, draw: 0 });
  const [thinking, setThinking] = useState(false);
  const w = winner(b);
  const full = b.every(Boolean);
  const over = !!w || full;

  const play = useCallback(
    (i: number) => {
      if (b[i] || over || thinking) return;
      const n = [...b];
      n[i] = "X";
      setB(n);
      const w1 = winner(n);
      if (w1 || n.every(Boolean)) {
        setTally((t) => (w1 ? { ...t, you: t.you + 1 } : { ...t, draw: t.draw + 1 }));
        if (w1) burst();
        return;
      }
      setThinking(true);
      setTimeout(() => {
        const m = aiMove(n);
        const n2 = [...n];
        n2[m] = "O";
        setB(n2);
        setThinking(false);
        const w2 = winner(n2);
        if (w2) setTally((t) => ({ ...t, ai: t.ai + 1 }));
        else if (n2.every(Boolean)) setTally((t) => ({ ...t, draw: t.draw + 1 }));
      }, 380);
    },
    [b, over, thinking]
  );

  const msg = w ? (w.who === "X" ? "You beat the AI" : "The AI wins this one") : full ? "Draw" : thinking ? "AI is thinking" : "You're X. Your move";

  return (
    <>
      <p className="status" aria-live="polite">{msg}</p>
      <div className="ttt">
        {b.map((c, i) => (
          <button
            key={i}
            type="button"
            onClick={() => play(i)}
            disabled={!!c || over || thinking}
            data-win={w?.line.includes(i) ?? false}
            aria-label={c ? `Square ${i + 1}, ${c}` : `Square ${i + 1}, empty`}
          >
            {c === "X" && <X />}
            {c === "O" && <O />}
          </button>
        ))}
      </div>
      <div className="score">
        <span>
          You <b>{tally.you}</b>
        </span>
        <span>
          AI <b>{tally.ai}</b>
        </span>
        <span>
          Draws <b>{tally.draw}</b>
        </span>
        <button type="button" className="btn btn--small" onClick={() => setB(Array(9).fill(null))}>
          New round
        </button>
      </div>
    </>
  );
}

const games = [
  { id: "reaction", name: "Reaction test", note: "How fast are you, really?" },
  { id: "memory", name: "Memory match", note: "Eight pairs from my stack" },
  { id: "ttt", name: "Tic-tac-toe", note: "Against a mostly perfect AI" },
] as const;

export function Arcade() {
  const [g, setG] = useState<(typeof games)[number]["id"]>("reaction");
  return (
    <section id="arcade" className="section arcade" aria-labelledby="arcade-title" data-tone="dark">
      <div className="wrap">
        <div className="section-head">
          <h2 id="arcade-title" className="section-title">Arcade</h2>
          <p className="section-lede">I build gamified products, so the portfolio gets games too. Scores stay in your browser.</p>
        </div>
        <div className="arcade__shell">
          <div className="games" role="tablist" aria-label="Games">
            {games.map((x) => (
              <button
                key={x.id}
                type="button"
                role="tab"
                aria-selected={g === x.id}
                aria-controls="game-stage"
                className="game-tab"
                onClick={() => setG(x.id)}
              >
                <b>{x.name}</b>
                <span>{x.note}</span>
              </button>
            ))}
          </div>
          <div className="stage" id="game-stage" role="tabpanel">
            {g === "reaction" && <Reaction />}
            {g === "memory" && <Memory />}
            {g === "ttt" && <TicTacToe />}
          </div>
        </div>
      </div>
    </section>
  );
}
