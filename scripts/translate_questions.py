"""Pre-translate form questions into every language Sarvam Translate supports.
Usage: python3 scripts/translate_questions.py   (key from ~/.config/sarvam/sarvam.env or SARVAM_API_KEY)
Writes convex/lib/questions.json. Re-run only when questions change."""
import json, os, pathlib, re, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
EN = {
    "Name": "Please tell your full name.",
    "Date of Birth": "Please tell your date of birth.",
    "No. of Dependents": "How many people depend on you?",
    "Country Name": "Which country do you live in?",
    "Citizenship": "What is your citizenship?",
    "Organization's Name": "Please tell the name of the organisation or business you work in.",
    "Designation/Profession": "What is your profession?",
    "Annual Income Rs.": "What is your yearly income in rupees?",
    "PAN": "Please tell your PAN card number.",
    "Mobile No.": "Please tell your mobile number.",
    "Date": "What is today's date?",
    "_confirm": "Is this correct?",
}
LANGS = ["hi-IN", "bn-IN", "te-IN", "ta-IN", "kn-IN", "ml-IN", "mr-IN", "gu-IN", "pa-IN", "od-IN", "as-IN", "ur-IN",
         "ne-IN", "kok-IN", "ks-IN", "sd-IN", "sa-IN", "sat-IN", "mni-IN", "brx-IN", "mai-IN", "doi-IN"]

def key():
    if os.environ.get("SARVAM_API_KEY"): return os.environ["SARVAM_API_KEY"]
    m = re.search(r"^SARVAM_API_KEY=(sk\S+)", (pathlib.Path.home() / ".config/sarvam/sarvam.env").read_text(), re.M)
    return m.group(1).strip("\"'")

def translate(text, lang, k):
    body = json.dumps({"input": text, "source_language_code": "en-IN", "target_language_code": lang,
                       "model": "sarvam-translate:v1", "mode": "formal", "numerals_format": "international"}).encode()
    req = urllib.request.Request("https://api.sarvam.ai/translate", body,
                                 {"api-subscription-key": k, "content-type": "application/json"})
    for attempt in range(4):
        try:
            return json.load(urllib.request.urlopen(req, timeout=60))["translated_text"].strip()
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and attempt < 3: time.sleep(2 ** attempt * 2); continue
            raise SystemExit(f"{lang}: HTTP {e.code} {e.read()[:200]!r}")

def main():
    k = key(); out = {"en-IN": EN}
    path = ROOT / "convex/lib/questions.json"
    if path.exists(): out.update(json.loads(path.read_text()))
    for lang in LANGS:
        if lang in out and set(out[lang]) == set(EN): continue  # resume
        out[lang] = {f: translate(t, lang, k) for f, t in EN.items()}
        print(lang, out[lang]["Name"]); time.sleep(1)  # ponytail: ~12 calls/lang, stays under 60 req/min
        path.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    path.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")

if __name__ == "__main__":
    main()
