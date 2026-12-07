"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MORSE, REPLIES, decode } from "@/lib/morse";
import { Symbols } from "./Morse";
import { ParticleHead } from "./ParticleHead";

type Source = "key" | "camera" | "demo";
type CamState = "off" | "loading" | "on" | "error";

const TIMING = {
  key: { dash: 200, letter: 650, word: 1700 },
  camera: { dash: 380, letter: 1100, word: 2600 },
};
const WINDOW_MS = 6500;
const MAX_TEXT = 26;
const WASM = "/mediapipe";
const MODEL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

type Seg = { s: number; e: number | null };
type Label = { t: number; c: string };

export function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  const [down, setDown] = useState(false);
  const [pattern, setPattern] = useState("");
  const [text, setText] = useState("");
  const [reply, setReply] = useState<React.ReactNode>(null);
  const [chart, setChart] = useState(false);
  const [cam, setCam] = useState<CamState>("off");
  const [camMsg, setCamMsg] = useState("");
  const [eyeScore, setEyeScore] = useState(0);

  const eng = useRef({
    high: false,
    downAt: 0,
    letterStart: 0,
    lastSource: "key" as Source,
    segs: [] as Seg[],
    labels: [] as Label[],
    pattern: "",
    text: "",
    letterTimer: 0 as number | ReturnType<typeof setTimeout>,
    wordTimer: 0 as number | ReturnType<typeof setTimeout>,
    demo: [] as ReturnType<typeof setTimeout>[],
    demoRunning: false,
    visible: true,
    camOn: false,
  });

  const timing = () => (eng.current.camOn ? TIMING.camera : TIMING.key);

  const clearTimers = () => {
    clearTimeout(eng.current.letterTimer);
    clearTimeout(eng.current.wordTimer);
  };

  const reset = useCallback(() => {
    const e = eng.current;
    clearTimers();
    e.pattern = "";
    e.text = "";
    e.labels = [];
    setPattern("");
    setText("");
  }, []);

  const stopDemo = useCallback(() => {
    const e = eng.current;
    if (!e.demoRunning) return;
    e.demo.forEach(clearTimeout);
    e.demo = [];
    e.demoRunning = false;
    e.high = false;
    e.segs = [];
    setDown(false);
    reset();
    setReply(null);
  }, [reset]);

  const commit = useCallback(() => {
    const e = eng.current;
    if (!e.pattern) return;
    const ch = decode(e.pattern);
    const lastSeg = e.segs[e.segs.length - 1];
    const end = lastSeg?.e ?? performance.now();
    e.labels.push({ t: (e.letterStart + end) / 2, c: ch });
    e.text = (e.text + ch).slice(-MAX_TEXT);
    e.pattern = "";
    setPattern("");
    setText(e.text);

    if (!e.demoRunning) {
      const word = e.text.trim().split(" ").pop() ?? "";
      if (REPLIES[word]) setReply(REPLIES[word]);
      else if (ch === "?") setReply("That pattern isn't a letter. Open the alphabet for a cheat sheet.");
    }

    clearTimeout(e.wordTimer);
    e.wordTimer = setTimeout(() => {
      if (e.text && !e.text.endsWith(" ")) {
        e.text = (e.text + " ").slice(-MAX_TEXT);
        setText(e.text);
      }
    }, timing().word - timing().letter);
  }, []);

  const press = useCallback(
    (source: Source) => {
      const e = eng.current;
      if (source !== "demo") stopDemo();
      if (e.high) return;
      clearTimers();
      e.high = true;
      e.lastSource = source;
      e.downAt = performance.now();
      if (!e.pattern) e.letterStart = e.downAt;
      e.segs.push({ s: e.downAt, e: null });
      setDown(true);
    },
    [stopDemo]
  );

  const release = useCallback(() => {
    const e = eng.current;
    if (!e.high) return;
    const now = performance.now();
    e.high = false;
    const seg = e.segs[e.segs.length - 1];
    if (seg) seg.e = now;
    setDown(false);
    const dur = now - e.downAt;
    const dashAt = e.lastSource === "demo" ? TIMING.key.dash : timing().dash;
    e.pattern += dur < dashAt ? "." : "-";
    setPattern(e.pattern);
    if (e.pattern.length >= 6) {
      commit();
      return;
    }
    e.letterTimer = setTimeout(commit, e.lastSource === "demo" ? TIMING.key.letter : timing().letter);
  }, [commit]);

  // Canvas trace
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let cobalt = "#1f2fff";
    let soft = "#dfe3ff";
    let flare = "#ff3d2e";
    let ink = "#0e1233";
    const readColors = () => {
      // Read from the canvas so the hero's own (dark) palette applies.
      const css = getComputedStyle(canvas);
      cobalt = css.getPropertyValue("--cobalt").trim() || cobalt;
      soft = css.getPropertyValue("--cobalt-soft").trim() || soft;
      flare = css.getPropertyValue("--flare").trim() || flare;
      ink = css.getPropertyValue("--ink").trim() || ink;
    };
    readColors();
    const themeWatch = new MutationObserver(readColors);
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const draw = () => {
      raf = requestAnimationFrame(draw);
      const e = eng.current;
      if (!e.visible) return;
      const now = performance.now();
      const span = w < 600 ? WINDOW_MS * 0.6 : WINDOW_MS;
      const x = (t: number) => w - ((now - t) / span) * w;
      const lo = h * 0.62;
      const hi = h * 0.2;

      ctx.clearRect(0, 0, w, h);
      e.segs = e.segs.filter((s) => s.e === null || x(s.e) > -10);
      e.labels = e.labels.filter((l) => x(l.t) > -30);

      // filled pulses
      for (const s of e.segs) {
        const x1 = x(s.s);
        const x2 = s.e === null ? w : x(s.e);
        ctx.fillStyle = s.e === null ? flare : soft;
        ctx.globalAlpha = s.e === null ? 0.18 : 1;
        ctx.fillRect(x1, hi, x2 - x1, lo - hi);
        ctx.globalAlpha = 1;
      }

      // square wave
      ctx.lineWidth = 1.75;
      ctx.lineJoin = "round";
      ctx.strokeStyle = cobalt;
      ctx.beginPath();
      ctx.moveTo(0, lo);
      for (const s of e.segs) {
        const x1 = x(s.s);
        const x2 = s.e === null ? w : x(s.e);
        ctx.lineTo(x1, lo);
        ctx.lineTo(x1, hi);
        ctx.lineTo(x2, hi);
        ctx.lineTo(x2, lo);
      }
      ctx.lineTo(w, lo);
      ctx.stroke();

      const active = e.segs.find((s) => s.e === null);
      if (active) {
        ctx.strokeStyle = flare;
        ctx.beginPath();
        ctx.moveTo(x(active.s), lo);
        ctx.lineTo(x(active.s), hi);
        ctx.lineTo(w, hi);
        ctx.stroke();
      }

      // pen head
      ctx.fillStyle = active ? flare : cobalt;
      ctx.beginPath();
      ctx.arc(w - 4, active ? hi : lo, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // decoded letters
      ctx.fillStyle = ink;
      ctx.textAlign = "center";
      ctx.font = `600 ${Math.round(h * 0.17)}px "Playfair Display Variable", Georgia, serif`;
      for (const l of e.labels) ctx.fillText(l.c, x(l.t), h * 0.88);
    };
    raf = requestAnimationFrame(draw);

    const io = new IntersectionObserver(([entry]) => {
      eng.current.visible = entry.isIntersecting;
    });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeWatch.disconnect();
    };
  }, []);

  // Keyboard: space bar while the hero is on screen
  useEffect(() => {
    let heroVisible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        heroVisible = entry.intersectionRatio > 0.35;
      },
      { threshold: [0, 0.35, 1] }
    );
    if (heroRef.current) io.observe(heroRef.current);

    const isField = (t: EventTarget | null) =>
      t instanceof HTMLElement &&
      (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) ||
        (["BUTTON", "A"].includes(t.tagName) && !t.classList.contains("blink-btn")));

    // While the intro's dot is spinning or opening the bio, space scrolls the page as usual.
    const journeyBusy = () => {
      const phase = heroRef.current?.closest<HTMLElement>(".intro")?.dataset.phase;
      return phase === "spin" || phase === "open";
    };

    const kd = (ev: KeyboardEvent) => {
      if (ev.code !== "Space" || !heroVisible || journeyBusy() || isField(ev.target)) return;
      ev.preventDefault();
      if (!ev.repeat) press("key");
    };
    const ku = (ev: KeyboardEvent) => {
      if (ev.code !== "Space") return;
      if (eng.current.high && eng.current.lastSource === "key") {
        ev.preventDefault();
        release();
      }
    };
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => {
      io.disconnect();
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }, [press, release]);

  // Intro: the page taps out "HI" on its own
  useEffect(() => {
    const e = eng.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hint = (
      <>
        Your turn. Hold the button<span className="key-hint"> or the <span className="kbd">space</span> bar</span>. Short is a dot, long is a dash.
      </>
    );
    if (reduce) {
      const id = setTimeout(() => setReply(hint), 0);
      return () => clearTimeout(id);
    }
    e.demoRunning = true;
    let t = 900;
    const at = (ms: number, fn: () => void) => e.demo.push(setTimeout(fn, ms));
    for (const letter of ["H", "I"]) {
      for (const sym of MORSE[letter]) {
        const len = sym === "." ? 110 : 340;
        at(t, () => press("demo"));
        at(t + len, () => release());
        t += len + 150;
      }
      t += TIMING.key.letter + 120;
    }
    at(t + 200, () => {
      e.demoRunning = false;
      e.demo = [];
      setReply(
        <>
          <strong>That was me saying hi.</strong> {hint}
        </>
      );
    });
    return () => {
      e.demo.forEach(clearTimeout);
      e.demo = [];
    };
  }, [press, release]);

  // Camera mode
  const camRef = useRef<{ stream?: MediaStream; raf?: number; lm?: { close: () => void } }>({});

  const stopCamera = useCallback(() => {
    const c = camRef.current;
    if (c.raf) cancelAnimationFrame(c.raf);
    c.stream?.getTracks().forEach((t) => t.stop());
    c.lm?.close();
    camRef.current = {};
    eng.current.camOn = false;
    if (eng.current.high && eng.current.lastSource === "camera") release();
    setCam("off");
    setEyeScore(0);
  }, [release]);

  const startCamera = useCallback(async () => {
    stopDemo();
    setCam("loading");
    setCamMsg("Asking for your camera");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      camRef.current.stream = stream;
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();

      setCamMsg("Loading the face model, about 4 MB");
      const { FilesetResolver, FaceLandmarker } = await import("@mediapipe/tasks-vision");
      const files = await FilesetResolver.forVisionTasks(WASM);
      const make = (delegate: "GPU" | "CPU") =>
        FaceLandmarker.createFromOptions(files, {
          baseOptions: { modelAssetPath: MODEL, delegate },
          outputFaceBlendshapes: true,
          runningMode: "VIDEO",
          numFaces: 1,
        });
      let lm;
      try {
        lm = await make("GPU");
      } catch {
        lm = await make("CPU");
      }
      if (!camRef.current.stream) {
        lm.close();
        return;
      }
      camRef.current.lm = lm;
      eng.current.camOn = true;
      setCam("on");
      setCamMsg("Looking for your face");

      let lastTime = -1;
      let closed = false;
      let lastUi = 0;
      let seen: boolean | null = null;
      const loop = () => {
        camRef.current.raf = requestAnimationFrame(loop);
        if (video.readyState < 2 || video.currentTime === lastTime) return;
        lastTime = video.currentTime;
        const res = lm.detectForVideo(video, performance.now());
        const cats = res.faceBlendshapes?.[0]?.categories;
        const face = !!cats;
        if (face !== seen) {
          seen = face;
          setCamMsg(face ? "Got you. Blink on purpose: quick for a dot, slow for a dash." : "Looking for your face");
        }
        if (!cats) {
          if (closed) {
            closed = false;
            release();
          }
          return;
        }
        const l = cats.find((c) => c.categoryName === "eyeBlinkLeft")?.score ?? 0;
        const r = cats.find((c) => c.categoryName === "eyeBlinkRight")?.score ?? 0;
        const score = (l + r) / 2;
        if (!closed && score > 0.5) {
          closed = true;
          press("camera");
        } else if (closed && score < 0.32) {
          closed = false;
          release();
        }
        const now = performance.now();
        if (now - lastUi > 60) {
          lastUi = now;
          setEyeScore(score);
        }
      };
      loop();
    } catch (err) {
      camRef.current.stream?.getTracks().forEach((t) => t.stop());
      camRef.current = {};
      eng.current.camOn = false;
      setCam("error");
      const name = err instanceof Error ? err.name : "";
      setCamMsg(
        name === "NotAllowedError"
          ? "Camera access was blocked. Allow it in your browser's site settings, or use the button."
          : name === "NotFoundError"
            ? "No camera found on this device. The button works the same way."
            : "The face model couldn't load. Check your connection and try again, or use the button."
      );
    }
  }, [press, release, stopDemo]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const camActive = cam === "on" || cam === "loading";

  return (
    <section id="top" className="hero" ref={heroRef} aria-labelledby="hero-name">
      <div className="wrap hero__inner">
        <ParticleHead>
          <h1 id="hero-name" className="hero__name" data-closed={down}>
            <span className="w">
              <span className="hero__dot" data-dot-slot aria-hidden="true" />
              Lamees
            </span>{" "}
            <span className="w">Adel</span>
          </h1>
        </ParticleHead>

        <p className="hero__role">Computer engineer and AI builder in Bahrain. I design and ship AI products, from hiring platforms to assistive tech.</p>

        <div className="decoder">
          <canvas ref={canvasRef} className="decoder__trace" aria-hidden="true" />
          <div className="decoder__body">
            <button
              type="button"
              className="blink-btn"
              data-down={down}
              aria-label="Blink. Tap for a dot, hold for a dash."
              onPointerDown={(ev) => {
                if (ev.button !== 0) return;
                ev.currentTarget.setPointerCapture(ev.pointerId);
                press("key");
              }}
              onPointerUp={release}
              onPointerCancel={release}
              onLostPointerCapture={release}
              onKeyDown={(ev) => {
                if (ev.key === "Enter" && !ev.repeat) {
                  ev.preventDefault();
                  press("key");
                }
              }}
              onKeyUp={(ev) => {
                if (ev.key === "Enter") release();
              }}
              onContextMenu={(ev) => ev.preventDefault()}
            >
              <span className="blink-btn__ring" />
              <svg className="blink-btn__eye" viewBox="0 0 52 30" fill="none" aria-hidden="true">
                <path d="M2 15C9 5 17 2 26 2s17 3 24 13c-7 10-15 13-24 13S9 25 2 15Z" stroke="currentColor" strokeWidth="3" />
                <circle cx="26" cy="15" r="6.5" fill="currentColor" />
              </svg>
            </button>

            <div className="readout">
              <div className="tape" aria-live="polite" aria-atomic="true">
                <span className="tape__text">{text}</span>
                <span className="tape__pattern" aria-hidden="true">
                  <Symbols pattern={pattern} />
                </span>
                <span className="caret" aria-hidden="true" />
              </div>
              <p className="reply" aria-live="polite">{reply}</p>
            </div>

            <div className="decoder__tools">
              <button
                type="button"
                className="btn btn--small"
                aria-pressed={camActive}
                onClick={() => (camActive ? stopCamera() : startCamera())}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                {camActive ? "Stop camera" : "Blink with your eyes"}
              </button>
              <button
                type="button"
                className="btn btn--small"
                aria-expanded={chart}
                aria-controls="morse-chart"
                onClick={() => setChart((v) => !v)}
              >
                {chart ? "Hide alphabet" : "Morse alphabet"}
              </button>
              <button
                type="button"
                className="btn btn--small"
                onClick={() => {
                  stopDemo();
                  reset();
                  setReply(null);
                }}
                disabled={!text && !pattern}
                style={{ opacity: !text && !pattern ? 0.45 : 1 }}
              >
                Clear
              </button>
            </div>
          </div>

          <div className="cam" hidden={cam === "off"}>
            <video ref={videoRef} className="cam__video" data-closed={down && cam === "on"} playsInline muted />
            <div>
              <p className="cam__status" role="status">
                {cam === "error" ? "Camera mode is off" : camMsg}
              </p>
              {cam === "error" ? (
                <p className="cam__note">{camMsg}</p>
              ) : (
                <>
                  <p className="cam__note">
                    This is how BlinkTalk works. Everything runs in your browser and the video never leaves your device.
                  </p>
                  <div className="meter" aria-hidden="true">
                    <span style={{ transform: `scaleX(${Math.min(1, eyeScore)})` }} />
                  </div>
                </>
              )}
            </div>
          </div>

          {chart && (
            <dl className="chart" id="morse-chart">
              {Object.entries(MORSE)
                .slice(0, 26)
                .map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd aria-label={v.replace(/\./g, "dot ").replace(/-/g, "dash ").trim()}>
                      <Symbols pattern={v} />
                    </dd>
                  </div>
                ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}
