"use client";

import { useEffect, useRef } from "react";

/** The brand dot and a single word, set edge to edge across the footer. */
export function Wordmark({ text }: { text: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const word = wordRef.current;
    if (!box || !word) return;

    // Font-size must apply instantly for the measurement below to be true.
    word.style.transition = "none";

    const fit = () => {
      const avail = box.clientWidth;
      word.style.fontSize = "100px";
      const w = word.getBoundingClientRect().width;
      if (w > 0 && avail > 0) word.style.fontSize = `${Math.floor((100 * avail) / w * 100) / 100}px`;
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    document.fonts?.ready.then(fit).catch(() => {});
    document.fonts?.addEventListener("loadingdone", fit);
    return () => {
      ro.disconnect();
      document.fonts?.removeEventListener("loadingdone", fit);
    };
  }, []);

  return (
    <div className="footer__name" ref={boxRef} aria-hidden="true">
      <span className="footer__word" ref={wordRef}>
        <span className="footer__mark" />
        {text}
      </span>
    </div>
  );
}
