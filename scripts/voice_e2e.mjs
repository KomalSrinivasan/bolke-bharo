// Run from repo root: node scripts/voice_e2e.mjs (uses .env.local deployment and ~/.config/sarvam/sarvam.env)
// Speak test answers with Bulbul, push them through the app's real answer action, print the verdicts.
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";
import fs from "node:fs";
const key = fs.readFileSync(process.env.HOME + "/.config/sarvam/sarvam.env", "utf8").match(/^SARVAM_API_KEY=(sk\S+)/m)[1].replace(/["']/g, "");
const url = process.env.CONVEX_URL ?? fs.readFileSync(".env.local", "utf8").match(/^VITE_CONVEX_URL=(\S+)/m)[1];
const c = new ConvexHttpClient(url);
const cases = [
  ["te-IN", "kavitha_te_conversation", "Mobile No.", "నా మొబైల్ నంబర్ 98490 12345"],
  ["te-IN", "kavitha_te_conversation", "Name", "నా పేరు లక్ష్మీ దేవి గోరంట్ల"],
  ["hi-IN", "aarti_hi_customer", "Date of Birth", "मेरी जन्म तिथि चौदह अगस्त उन्नीस सौ इकहत्तर है"],
  ["ta-IN", "nila_ta_customer", "Annual Income Rs.", "என் ஆண்டு வருமானம் இரண்டு லட்சம் ரூபாய்"],
  ["en-IN", "neha_en_customer", "PAN", "My PAN number is A K L P G 4 8 2 1 Q"],
];
for (const [lang, speaker, field, text] of cases) {
  const r = await fetch("https://api.sarvam.ai/text-to-speech", { method: "POST", headers: { "api-subscription-key": key, "content-type": "application/json" },
    body: JSON.stringify({ text, language_code: lang, model: "bulbul:v4-flash", speaker }) });
  if (!r.ok) { console.log(lang, "TTS", r.status, (await r.text()).slice(0, 200)); continue; }
  const wav = Buffer.from((await r.json()).audios[0], "base64");
  const sessionId = await c.mutation(api.sessions.create, { formId: "sbi_aof", lang });
  const t0 = Date.now();
  try { await c.action(api.voice.answer, { sessionId, field, audio: wav.buffer.slice(wav.byteOffset, wav.byteOffset + wav.byteLength), mime: "audio/wav" }); }
  catch (e) { console.log(lang, field, "ERROR", String(e).slice(0, 300)); continue; }
  const d = await c.query(api.sessions.get, { sessionId });
  const f = d.fields.find((x) => x.key === field);
  console.log(`${lang} ${field} ${Date.now() - t0}ms ->`, f.answer ? `OK "${f.answer.value}" from "${f.answer.quote}"` : `REJECTED ${f.rejected?.reason} | heard "${f.rejected?.transcript}"`);
}
