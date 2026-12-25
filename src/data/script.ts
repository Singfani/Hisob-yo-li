import type { ScriptMode } from "../types";

const DIGRAPHS: Array<[RegExp, string]> = [
  [/O'|O‘|O’|O`/g, "Ў"],
  [/o'|o‘|o’|o`/g, "ў"],
  [/G'|G‘|G’|G`/g, "Ғ"],
  [/g'|g‘|g’|g`/g, "ғ"],
  [/Sh|SH/g, "Ш"],
  [/sh/g, "ш"],
  [/Ch|CH/g, "Ч"],
  [/ch/g, "ч"],
  [/Ye|YE/g, "Е"],
  [/ye/g, "е"],
  [/Yo|YO/g, "Ё"],
  [/yo/g, "ё"],
  [/Yu|YU/g, "Ю"],
  [/yu/g, "ю"],
  [/Ya|YA/g, "Я"],
  [/ya/g, "я"],
  [/Ts|TS/g, "Ц"],
  [/ts/g, "ц"],
];

const CHARS: Record<string, string> = {
  A: "А", a: "а", B: "Б", b: "б", D: "Д", d: "д", E: "Э", e: "е",
  F: "Ф", f: "ф", G: "Г", g: "г", H: "Ҳ", h: "ҳ", I: "И", i: "и",
  J: "Ж", j: "ж", K: "К", k: "к", L: "Л", l: "л", M: "М", m: "м",
  N: "Н", n: "н", O: "О", o: "о", P: "П", p: "п", Q: "Қ", q: "қ",
  R: "Р", r: "р", S: "С", s: "с", T: "Т", t: "т", U: "У", u: "у",
  V: "В", v: "в", X: "Х", x: "х", Y: "Й", y: "й", Z: "З", z: "з",
  "'": "ъ", "’": "ъ", "‘": "ъ",
};

export function toCyrillic(text: string): string {
  if (!text) return "";
  let out = text;
  for (const [re, rep] of DIGRAPHS) {
    out = out.replace(re, rep);
  }
  out = out.replace(/\bE/g, "Э").replace(/\be/g, "э");
  return out
    .split("")
    .map((ch) => (ch in CHARS ? CHARS[ch] : ch))
    .join("");
}

export function tr(text: string, script: ScriptMode): string {
  return script === "cyr" ? toCyrillic(text) : text;
}
