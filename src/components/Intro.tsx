"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { particleGrid, pixelRatio } from "@/lib/particles";

/*
  The intro pins the dark hero while the dot in the name travels:
  it falls and bounces below the Morse decoder, spins like a coin to the
  centre, then grows until it fills the screen. Its squares close up into
  the bio's white background, which keeps the same square grid, faintly.
  The dot is drawn on a fixed grid, like the particle name; when the name is
  plain text (touch, reduced motion, failure) the dot is plain too.
  Small screens and reduced motion get the plain layout (CSS decides,
  with the same query as below).
*/
const QUERY = "(min-width: 720px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)";

const T = {
  hold: 0.04,
  fall: 0.28,
  spin: 0.5,
  grow: 0.78,
  swellFrom: 0.72,
  swellTo: 0.86,
  veilFrom: 0.82,
  veilTo: 0.9,
  bioFrom: 0.86,
  bioTo: 0.96,
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const bounce = (t: number) => {
  const n = 7.5625;
  const d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
  return n * (t -= 2.625 / d) * t + 0.984375;
};

export function Intro({ hero, bio }: { hero: ReactNode; bio: ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLCanvasElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const bioRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const pin = pinRef.current!;
    const stage = stageRef.current!;
    const canvas = dotsRef.current!;
    const veil = veilRef.current!;
    const bioEl = bioRef.current!;
    const slot = wrap.querySelector<HTMLElement>("[data-dot-slot]");
    const head = slot?.closest<HTMLElement>(".hero__head") ?? null;
    const h1 = wrap.querySelector<HTMLElement>("h1");
    const decoder = wrap.querySelector<HTMLElement>(".decoder");
    const ctx = canvas.getContext("2d");
    const mq = window.matchMedia(QUERY);

    let raf = 0;
    let visible = true;
    let last = -1;
    let dpr = 1;
    let gap = 3;
    let size = 2;
    let pattern: CanvasPattern | null = null;
    const start = { x: 0, y: 0, d: 0 };
    let landY = 0;

    // Grid, canvas size and the background texture that matches them.
    const setup = () => {
      dpr = pixelRatio();
      const W = pin.clientWidth;
      const H = pin.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const fs = h1 ? parseFloat(getComputedStyle(h1).fontSize) : 120;
      const g = particleGrid(fs, dpr);
      gap = g.gap;
      size = g.size;
      const tile = document.createElement("canvas");
      tile.width = tile.height = gap;
      const t = tile.getContext("2d");
      if (t && ctx) {
        t.fillStyle = "#fff";
        t.fillRect(0, 0, size, size);
        pattern = ctx.createPattern(tile, "repeat");
      }
      wrap.style.setProperty("--grid", `${gap / dpr}px`);
      wrap.style.setProperty("--square", `${size / dpr}px`);
    };

    const reset = () => {
      for (const el of [stage, veil, bioEl]) el.removeAttribute("style");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      if (head) head.dataset.dot = "home";
      pin.dataset.tone = "dark";
      wrap.dataset.phase = "hero";
      last = -1;
    };

    const measure = () => {
      if (!slot) return;
      const pr = pin.getBoundingClientRect();
      const sr = slot.getBoundingClientRect();
      start.d = sr.width;
      start.x = sr.left - pr.left + sr.width / 2;
      start.y = sr.top - pr.top + sr.height / 2;
      const bottom = decoder ? decoder.getBoundingClientRect().bottom - pr.top : pr.height * 0.75;
      landY = Math.min(pr.height - start.d * 0.75, bottom + (pr.height - bottom) / 2);
    };

    // Whole squares only: for each grid row, fill the run of cells whose
    // centres fall inside the ellipse. `fill` paints the same cells solid.
    const disc = (cx: number, cy: number, rx: number, ry: number, particles: boolean, swell: number) => {
      if (!ctx) return;
      if (!particles || !pattern) {
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.max(rx, 0.5), ry, 0, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      const rows = Math.ceil(canvas.height / gap);
      const j0 = Math.max(0, Math.floor((cy - ry) / gap));
      const j1 = Math.min(rows - 1, Math.ceil((cy + ry) / gap));
      const runs: number[] = [];
      for (let j = j0; j <= j1; j++) {
        const dy = (j * gap + size / 2 - cy) / ry;
        if (dy <= -1 || dy >= 1) continue;
        const dx = rx * Math.sqrt(1 - dy * dy);
        const k0 = Math.ceil((cx - dx - size / 2) / gap);
        const k1 = Math.floor((cx + dx - size / 2) / gap);
        if (k1 >= k0) runs.push(k0 * gap, j * gap, (k1 - k0 + 1) * gap);
      }
      ctx.fillStyle = pattern;
      for (let i = 0; i < runs.length; i += 3) ctx.fillRect(runs[i], runs[i + 1], runs[i + 2], gap);
      if (swell > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${swell})`;
        for (let i = 0; i < runs.length; i += 3) ctx.fillRect(runs[i], runs[i + 1], runs[i + 2], gap);
      }
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || !mq.matches) return;

      const r = wrap.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      const p = travel > 0 ? clamp(-r.top / travel) : 0;
      if (Math.abs(p - last) < 0.0005) return;
      last = p;

      const W = pin.clientWidth;
      const H = pin.clientHeight;
      if (canvas.width !== Math.round(W * pixelRatio())) setup();
      if (p < T.fall || start.d === 0) measure();

      const fall = span(p, T.hold, T.fall);
      const spin = inOut(span(p, T.fall, T.spin));
      const grow = inOut(span(p, T.spin, T.grow));
      const swell = 0.92 * inOut(span(p, T.swellFrom, T.swellTo));
      const veilIn = inOut(span(p, T.veilFrom, T.veilTo));
      const away = p > T.hold * 0.5;
      const particles = head?.dataset.particles === "on";

      // Where the dot is, and its size and turn.
      let x = start.x;
      let y = lerp(start.y, landY, bounce(fall));
      if (spin > 0) {
        x = lerp(start.x, W / 2, spin);
        y = lerp(landY, H / 2, spin) - Math.sin(Math.PI * spin) * H * 0.12;
      }
      const r0 = (start.d / 2) * (1 + 0.3 * spin);
      const R = Math.hypot(W / 2, H / 2) + gap;
      const radius = grow > 0 ? lerp(r0, R, grow) : r0;
      const turn = Math.abs(Math.cos(((720 * spin) / 180) * Math.PI));

      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (away && veilIn < 1) {
          disc(x * dpr, y * dpr, radius * dpr * turn, radius * dpr, particles, swell);
        }
      }
      if (head) head.dataset.dot = away ? "away" : "home";
      // Once the squares close up into white, the menu switches to its light style.
      pin.dataset.tone = swell > 0.45 ? "light" : "dark";

      // The hero steps back while the dot crosses to the centre.
      stage.style.opacity = String(1 - 0.86 * spin);
      stage.style.transform = `scale(${1 - 0.04 * spin})`;

      // The bio's textured white takes over from the closed-up squares.
      veil.style.opacity = String(veilIn);
      veil.style.visibility = veilIn > 0 ? "visible" : "hidden";
      veil.style.pointerEvents = veilIn > 0.5 ? "auto" : "none";

      const b = inOut(span(p, T.bioFrom, T.bioTo));
      bioEl.style.opacity = String(b);
      bioEl.style.transform = `translateY(${(1 - b) * 28}px)`;

      wrap.dataset.phase = grow > 0 ? "open" : spin > 0 ? "spin" : fall > 0 ? "fall" : "hero";
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(wrap);

    const refresh = () => {
      last = -1;
      start.d = 0;
      if (mq.matches) setup();
    };
    const onChange = () => (mq.matches ? refresh() : reset());
    mq.addEventListener("change", onChange);
    window.addEventListener("resize", refresh);
    document.fonts?.ready.then(refresh).catch(() => {});
    // The name switches between particles and text after load: redraw to match.
    const mo = head ? new MutationObserver(() => (last = -1)) : null;
    if (head) mo!.observe(head, { attributes: true, attributeFilter: ["data-particles"] });

    if (mq.matches) setup();
    else reset();
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      mo?.disconnect();
      mq.removeEventListener("change", onChange);
      window.removeEventListener("resize", refresh);
    };
  }, []);

  return (
    <div className="intro" ref={wrapRef} data-phase="hero">
      <div className="intro__pin tone-dark" ref={pinRef} data-tone="dark">
        <div className="intro__stage" ref={stageRef}>
          {hero}
        </div>
        <canvas className="intro__dots" ref={dotsRef} aria-hidden="true" />
        <div className="intro__veil tone-light" ref={veilRef} data-tone="light">
          <div className="intro__bio" ref={bioRef}>
            {bio}
          </div>
        </div>
      </div>
    </div>
  );
}
