"use client";

import { useEffect, useRef, useState } from "react";

const links = [
  { id: "work", label: "Work" },
  { id: "path", label: "Path" },
  { id: "toolkit", label: "Toolkit" },
  { id: "arcade", label: "Arcade" },
  { id: "contact", label: "Contact" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [dark, setDark] = useState(false);
  const [tone, setTone] = useState<"dark" | "light">("dark");
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the theme is set by an inline script before hydration
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);

  const toggleTheme = () => {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#0b0e24" : "#eef0f5");
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setDark(!dark);
  };

  useEffect(() => {
    // Match the bar to whatever sits under it: dark glass over dark areas.
    let ticking = false;
    const readTone = () => {
      ticking = false;
      const bar = barRef.current;
      if (!bar) return;
      const r = bar.getBoundingClientRect();
      const under = document
        .elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        .find((el) => !bar.contains(el));
      setTone(under?.closest<HTMLElement>("[data-tone]")?.dataset.tone === "dark" ? "dark" : "light");
    };
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(readTone);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ["top", ...links.map((l) => l.id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      io.disconnect();
    };
  }, []);

  return (
    <header className="nav" data-scrolled={scrolled} data-tone={tone}>
      <nav className="nav__bar" aria-label="Main" ref={barRef}>
        <a href="#top" className="nav__mark">
          <span className="nav__dot" aria-hidden="true" />
          Lamees Adel
        </a>
        <ul className="nav__links">
          {links.map((l) => (
            <li key={l.id}>
              <a href={`#${l.id}`} aria-current={active === l.id ? "true" : undefined}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="theme-btn"
          onClick={toggleTheme}
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          title={dark ? "Light mode" : "Dark mode"}
        >
          <svg className="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
          </svg>
          <svg className="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1Z" />
          </svg>
        </button>
        <a className="btn btn--cta nav__cta" href="#contact">
          Work with me
        </a>
      </nav>
    </header>
  );
}
