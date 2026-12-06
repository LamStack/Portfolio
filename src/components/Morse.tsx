import { MORSE } from "@/lib/morse";

export function Symbols({ pattern }: { pattern: string }) {
  return (
    <>
      {pattern.split("").map((s, i) => (
        <span key={i} className={`sym ${s === "." ? "sym--dot" : "sym--dash"}`} />
      ))}
    </>
  );
}

/** A phrase drawn as Morse shapes, used in the footer. */
export function MorseLine({ text }: { text: string }) {
  const words = text.toUpperCase().split(" ");
  return (
    <span className="footer__morse" aria-label={`${text} in Morse code`} role="img">
      {words.map((w, wi) => (
        <span key={wi} style={{ display: "contents" }}>
          {wi > 0 && <span className="gap gap--word" />}
          {w.split("").map((c, ci) => (
            <span key={ci} style={{ display: "contents" }}>
              {ci > 0 && <span className="gap" />}
              <Symbols pattern={MORSE[c] ?? ""} />
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
