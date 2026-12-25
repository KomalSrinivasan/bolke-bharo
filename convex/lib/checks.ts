import type { FieldKind } from "./forms";

// Plain code that decides whether a model's answer may go on the form.
// The model proposes {value, quote}; nothing is written unless both checks pass.

const squash = (s: string) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "");

/** The quote must appear in what the person actually said. */
export function quoteInTranscript(quote: string, transcript: string): boolean {
  const q = squash(quote);
  return q.length > 0 && squash(transcript).includes(q);
}

const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 0, 6, 7, 8, 9, 5], [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7], [4, 0, 1, 2, 3, 9, 5, 6, 7, 8], [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2], [7, 6, 5, 9, 8, 2, 1, 0, 4, 3], [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 5, 7, 6, 2, 8, 3, 0, 9, 4], [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7], [9, 4, 5, 3, 1, 2, 6, 8, 7, 0], [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5], [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];
const verhoeff = (digits: string) =>
  [...digits].reverse().reduce((c, d, i) => VERHOEFF_D[c][VERHOEFF_P[i % 8][Number(d)]], 0) === 0;

const validDate = (s: string) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  if (!m) return false;
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return y >= 1900 && y <= 2100 && dt.getUTCDate() === d && dt.getUTCMonth() === mo - 1;
};

/** Normalise a proposed value for its field kind; returns the value to write, or an error to re-ask with. */
export function checkValue(kind: FieldKind, raw: string): { ok: true; value: string } | { ok: false; reason: string } {
  const v = raw.trim().replace(/\s+/g, " ");
  const digits = v.replace(/\D/g, "");
  const up = v.toUpperCase().replace(/[^A-Z0-9]/g, "");
  switch (kind) {
    case "mobile":
      return /^[6-9]\d{9}$/.test(digits.slice(-10)) && digits.length <= 12
        ? { ok: true, value: digits.slice(-10) }
        : { ok: false, reason: "mobile number must be 10 digits starting 6-9" };
    case "pin":
      return /^[1-9]\d{5}$/.test(digits) ? { ok: true, value: digits } : { ok: false, reason: "PIN code must be 6 digits" };
    case "aadhaar":
      return /^[2-9]\d{11}$/.test(digits) && verhoeff(digits)
        ? { ok: true, value: `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8)}` }
        : { ok: false, reason: "Aadhaar number is not valid (12 digits, checksum)" };
    case "pan":
      return /^[A-Z]{5}\d{4}[A-Z]$/.test(up) ? { ok: true, value: up } : { ok: false, reason: "PAN must look like ABCDE1234F" };
    case "ifsc":
      return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(up) ? { ok: true, value: up } : { ok: false, reason: "IFSC must look like SBIN0001234" };
    case "number":
      return digits.length > 0 && digits.length <= 12 ? { ok: true, value: String(Number(digits)) } : { ok: false, reason: "need a number" };
    case "date": {
      const p = v.match(/\d+/g) ?? [];
      const s = p.length === 3 ? `${p[0].padStart(2, "0")}/${p[1].padStart(2, "0")}/${p[2]}` : v;
      return validDate(s) ? { ok: true, value: s } : { ok: false, reason: "date must be a real date, DD/MM/YYYY" };
    }
    case "name":
      return /^[A-Za-z .'-]{2,80}$/.test(v) ? { ok: true, value: v } : { ok: false, reason: "name must be in English letters" };
    case "text":
      return v.length >= 2 && v.length <= 120 ? { ok: true, value: v } : { ok: false, reason: "answer is empty or too long" };
  }
}
