export const MORSE: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....",
  I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.",
  Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
  Y: "-.--", Z: "--..",
  "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....",
  "6": "-....", "7": "--...", "8": "---..", "9": "----.", "0": "-----",
};

const REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE).map(([k, v]) => [v, k])
);

export function decode(pattern: string): string {
  return REVERSE[pattern] ?? "?";
}

export function encode(text: string): string[] {
  return text
    .toUpperCase()
    .split("")
    .map((c) => (c === " " ? " " : MORSE[c] ?? ""))
    .filter(Boolean);
}

/** Replies for words a visitor might tap out. */
export const REPLIES: Record<string, string> = {
  HI: "Hi back. You just used BlinkTalk's decoder.",
  HELLO: "Hello to you too. Now try your name.",
  HEY: "Hey. Scroll down for the work, or keep blinking.",
  SOS: "Message received. Email is faster, it's at the bottom.",
  AI: "That's the day job.",
  LAMEES: "That's me. Nice keying.",
  HIRE: "Good choice. The contact section is waiting.",
  OK: "OK.",
  YES: "Yes.",
  NO: "Fair.",
  LOL: "Glad someone's having fun.",
  BAHRAIN: "Typed from Bahrain, decoded anywhere.",
};
