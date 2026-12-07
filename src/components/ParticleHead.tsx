"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { particleGrid, pixelRatio } from "@/lib/particles";

/*
  Draws the hero name from tiny square particles. Particles near the pointer
  are pushed outwards, the rest stay put, and each eases back home.
  The real <h1> stays in the page for assistive tech, and is what people see
  on touch devices, with reduced motion or forced colours, or if this fails.
  The name's dot is drawn from the same particles; when the intro sends it on
  its scroll journey (data-dot="away" on this wrapper) it is left out here.
*/
const RADIUS = 90; // css px around the pointer that gets scattered
const RETURN = 7; // 1 to 20: how quickly particles ease home
const PAD = 180; // room around the name for scattered particles
const FRICTION = 0.82;
const PUSH = 3.4;
const SETTLED = "#ffffff";

export function ParticleHead({ children }: { children: ReactNode }) {
  const headRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const head = headRef.current!;
    const canvas = canvasRef.current!;
    const h1 = head.querySelector<HTMLElement>("h1");
    if (!h1) return;

    const fineQ = window.matchMedia("(hover: hover) and (pointer: fine)");
    const calmQ = window.matchMedia("(prefers-reduced-motion: reduce)");
    const contrastQ = window.matchMedia("(forced-colors: active)");

    let ctx: CanvasRenderingContext2D | null = null;
    let on = false;
    let raf = 0;
    let running = false;
    let last = 0;
    let token = 0;
    let dpr = 1;
    let size = 2;
    let n = 0;
    let moving = "#7c86ff";
    let hx = new Float32Array(0);
    let hy = hx, px = hx, py = hx, vx = hx, vy = hx;
    let moved = new Int32Array(0);
    let isDot = new Uint8Array(0);
    let dotAway = head.dataset.dot === "away";
    const ptr = { x: 0, y: 0, in: false };

    const off = () => {
      on = false;
      cancelAnimationFrame(raf);
      running = false;
      head.dataset.particles = "off";
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    };

    // Draw the name as the browser laid it out, one character at a time, then
    // sample it on a square grid. Works in layout pixels, so a scaled parent
    // (the intro's step-back) doesn't skew it.
    const build = () => {
      const hr = head.getBoundingClientRect();
      const scale = hr.width / head.offsetWidth || 1;
      dpr = pixelRatio();
      const cw = head.offsetWidth + PAD * 2;
      const ch = head.offsetHeight + PAD * 2;
      canvas.style.left = canvas.style.top = `${-PAD}px`;
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);

      const h1Box = h1.getBoundingClientRect();
      canvas.style.transformOrigin = `50% ${PAD + ((h1Box.top - hr.top) / scale + (h1Box.height / scale) * 0.58)}px`;

      const offCanvas = document.createElement("canvas");
      offCanvas.width = canvas.width;
      offCanvas.height = canvas.height;
      const o = offCanvas.getContext("2d", { willReadFrequently: true });
      if (!o) throw new Error("No 2D canvas");
      const cs = getComputedStyle(h1);
      const fs = parseFloat(cs.fontSize);
      o.font = `${cs.fontWeight} ${fs * dpr}px ${cs.fontFamily}`;
      o.fillStyle = "#fff";
      o.textBaseline = "alphabetic";
      const ascent = o.measureText("L").fontBoundingBoxAscent || fs * dpr * 0.8;

      const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const t = node.textContent ?? "";
        for (let i = 0; i < t.length; i++) {
          if (!t[i].trim()) continue;
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const r = range.getClientRects()[0];
          if (!r) continue;
          const x = ((r.left - hr.left) / scale + PAD) * dpr;
          const y = ((r.top - hr.top) / scale + PAD) * dpr + ascent;
          o.fillText(t[i], x, y);
        }
      }

      // Sample the letters, then the dot, on the shared grid.
      const grid = particleGrid(fs, dpr);
      const gap = grid.gap;
      size = grid.size;
      const sample = (into: number[]) => {
        const data = o.getImageData(0, 0, offCanvas.width, offCanvas.height).data;
        const start = Math.floor(gap / 2);
        for (let y = start; y < offCanvas.height; y += gap) {
          for (let x = start; x < offCanvas.width; x += gap) {
            if (data[(y * offCanvas.width + x) * 4 + 3] > grid.threshold) into.push(x, y);
          }
        }
      };
      const pts: number[] = [];
      sample(pts);
      const textCount = pts.length / 2;
      if (textCount < 60) throw new Error("Too few particles to draw the name");

      const dot = h1.querySelector<HTMLElement>(".hero__dot");
      if (dot) {
        const r = dot.getBoundingClientRect();
        o.clearRect(0, 0, offCanvas.width, offCanvas.height);
        o.beginPath();
        o.arc(
          ((r.left - hr.left) / scale + PAD + r.width / scale / 2) * dpr,
          ((r.top - hr.top) / scale + PAD + r.height / scale / 2) * dpr,
          (r.width / scale / 2) * dpr,
          0,
          Math.PI * 2
        );
        o.fill();
        sample(pts);
      }
      n = pts.length / 2;

      hx = new Float32Array(n);
      hy = new Float32Array(n);
      px = new Float32Array(n);
      py = new Float32Array(n);
      vx = new Float32Array(n);
      vy = new Float32Array(n);
      moved = new Int32Array(n);
      isDot = new Uint8Array(n);
      isDot.fill(1, textCount);
      for (let i = 0; i < n; i++) {
        hx[i] = px[i] = pts[i * 2];
        hy[i] = py[i] = pts[i * 2 + 1];
      }
      moving = getComputedStyle(canvas).getPropertyValue("--cobalt").trim() || moving;
    };

    const draw = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const half = size / 2;
      const near = 2.25 * dpr * dpr;
      ctx.fillStyle = SETTLED;
      let m = 0;
      for (let i = 0; i < n; i++) {
        if (dotAway && isDot[i]) continue;
        const dx = px[i] - hx[i];
        const dy = py[i] - hy[i];
        if (dx * dx + dy * dy > near) {
          moved[m++] = i;
          continue;
        }
        ctx.fillRect(Math.round(px[i] - half), Math.round(py[i] - half), size, size);
      }
      ctx.fillStyle = moving;
      for (let j = 0; j < m; j++) {
        const i = moved[j];
        ctx.fillRect(Math.round(px[i] - half), Math.round(py[i] - half), size, size);
      }
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(3, (t - last) / 16.667) : 1;
      last = t;
      const r = RADIUS * dpr;
      const r2 = r * r;
      const k = 1 - Math.pow(1 - RETURN / 100, dt);
      const fr = Math.pow(FRICTION, dt);
      const kick = PUSH * dpr * dt * 2;
      let busy = false;

      for (let i = 0; i < n; i++) {
        if (ptr.in) {
          const dx = px[i] - ptr.x;
          const dy = py[i] - ptr.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < r2) {
            const d = Math.sqrt(d2) || 0.001;
            const f = 1 - d / r;
            vx[i] += (dx / d) * f * f * kick;
            vy[i] += (dy / d) * f * f * kick;
          }
        }
        vx[i] *= fr;
        vy[i] *= fr;
        px[i] += vx[i] * dt + (hx[i] - px[i]) * k;
        py[i] += vy[i] * dt + (hy[i] - py[i]) * k;
        if (!busy && (Math.abs(px[i] - hx[i]) > 0.25 || Math.abs(py[i] - hy[i]) > 0.25)) busy = true;
      }
      draw();

      if (!busy && !ptr.in) {
        px.set(hx);
        py.set(hy);
        vx.fill(0);
        vy.fill(0);
        draw();
        cancelAnimationFrame(raf);
        running = false;
        last = 0;
      }
    };

    const wake = () => {
      if (!on || running) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    };

    const start = async () => {
      if (!fineQ.matches || calmQ.matches || contrastQ.matches) return off();
      const mine = ++token;
      try {
        ctx = ctx ?? canvas.getContext("2d");
        if (!ctx) throw new Error("No 2D canvas");
        const family = getComputedStyle(h1).fontFamily;
        await Promise.race([
          document.fonts.load(`700 100px ${family}`),
          new Promise((res) => setTimeout(res, 2500)),
        ]);
        if (mine !== token) return;
        build();
        draw();
        head.dataset.particles = "on";
        on = true;
      } catch (err) {
        console.warn("Particle name fell back to the real heading:", err);
        off();
      }
    };

    // While the intro's dot spins or opens the bio, the name stays still.
    const journeyBusy = () => {
      const phase = head.closest<HTMLElement>(".intro")?.dataset.phase;
      return phase === "spin" || phase === "open";
    };

    const onMove = (e: PointerEvent) => {
      if (!on) return;
      const r = canvas.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      ptr.x = ((e.clientX - r.left) * canvas.width) / r.width;
      ptr.y = ((e.clientY - r.top) * canvas.height) / r.height;
      ptr.in = inside && e.pointerType !== "touch" && !journeyBusy();
      if (ptr.in) wake();
    };
    const leave = () => {
      ptr.in = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    window.addEventListener("scroll", leave, { passive: true });

    // The intro takes the dot away on scroll and gives it back at the top.
    const mo = new MutationObserver(() => {
      const away = head.dataset.dot === "away";
      if (away === dotAway) return;
      dotAway = away;
      if (on && !running) draw();
    });
    mo.observe(head, { attributes: true, attributeFilter: ["data-dot"] });

    let pending = 0;
    const ro = new ResizeObserver(() => {
      if (!on) return;
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => {
        try {
          build();
          draw();
        } catch {
          off();
        }
      });
    });
    ro.observe(head);

    for (const q of [fineQ, calmQ, contrastQ]) q.addEventListener("change", start);
    start();

    return () => {
      token++;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pending);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      window.removeEventListener("scroll", leave);
      for (const q of [fineQ, calmQ, contrastQ]) q.removeEventListener("change", start);
    };
  }, []);

  return (
    <div className="hero__head" ref={headRef} data-particles="off">
      {children}
      <canvas className="hero__particles" ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
