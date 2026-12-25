import { useEffect, useRef, useState } from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import { ConvexError } from "convex/values";
import { api } from "../convex/_generated/api";
import type { Id } from "../convex/_generated/dataModel";
import { languages, type Lang } from "../convex/lib/languages";

type Route = { page: "home" } | { page: "fill" | "watch"; id: Id<"sessions"> };

function parse(hash: string): Route {
  const [, page, id] = hash.replace(/^#/, "").split("/");
  return (page === "fill" || page === "watch") && id ? { page, id: id as Id<"sessions"> } : { page: "home" };
}

export default function App() {
  const [route, setRoute] = useState(parse(location.hash));
  useEffect(() => {
    const on = () => setRoute(parse(location.hash));
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return (
    <main className="mx-auto max-w-6xl p-4">
      <header className="mb-4 flex items-baseline gap-3">
        <a href="#/" className="text-2xl font-bold">Bolke Bharo</a>
        <span className="text-stone-600">fill a paper form by speaking any Indian language or English</span>
      </header>
      {route.page === "home" ? <Home /> : <Form id={route.id} watch={route.page === "watch"} />}
    </main>
  );
}

function Home() {
  const create = useMutation(api.sessions.create);
  const start = async (lang: Lang) => {
    const id = await create({ formId: "sbi_aof", lang });
    location.hash = `#/fill/${id}`;
  };
  return (
    <div className="space-y-4">
      <p>Pick your language. The form asks one question at a time; answer aloud, hear it read back, then confirm.</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6">
        {languages.map((l) => (
          <button key={l.code} className="rounded bg-orange-700 px-3 py-3 text-white" onClick={() => void start(l.code)}>
            <span className="block text-lg">{l.native}</span>
            <span className="block text-xs opacity-80">{l.name}{l.voice ? "" : " · text questions"}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Form({ id, watch }: { id: Id<"sessions">; watch: boolean }) {
  const data = useQuery(api.sessions.get, { sessionId: id });
  const [active, setActive] = useState(0);
  if (data === undefined) return <p>Loading...</p>;
  if (data === null) return <p>Session not found.</p>;
  const done = data.fields.filter((f) => f.answer?.confirmed).length;
  return (
    <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
      <div className="relative self-start overflow-hidden rounded border border-stone-300 bg-white">
        <img src={data.image} alt={data.title} className="block w-full" />
        {data.fields.map((f, i) => {
          const [x0, y0, x1, y1] = f.box;
          const a = f.answer;
          return (
            <button
              key={f.key}
              title={a?.quote ? `You said: "${a.quote}"` : f.key}
              onClick={() => !watch && setActive(i)}
              className={`absolute flex items-center overflow-hidden px-1 text-left font-mono leading-none ${
                i === active && !watch ? "ring-2 ring-orange-600" : ""
              } ${a?.value ? (a.confirmed ? "bg-green-100/70 text-blue-900" : "bg-yellow-100/80 text-blue-900") : "bg-orange-200/30"}`}
              style={{ left: `${x0 * 100}%`, top: `${y0 * 100}%`, width: `${(x1 - x0) * 100}%`, height: `${(y1 - y0) * 100}%`, fontSize: "clamp(7px, 1.1vw, 14px)" }}
            >
              {a?.value}
            </button>
          );
        })}
      </div>
      <aside className="space-y-3">
        <p className="text-sm text-stone-600">{data.title} · {done}/{data.fields.length} confirmed</p>
        {watch ? (
          <p>Watching live. Fields turn yellow when heard and green when the speaker confirms them.</p>
        ) : (
          <>
            <Turn id={id} lang={data.session.lang as Lang} voice={data.voice} confirmPhrase={data.confirmPhrase} field={data.fields[active]} onNext={() => setActive((active + 1) % data.fields.length)} />
            <p className="text-sm">
              Share with family to watch live: <a className="underline" href={`#/watch/${id}`} target="_blank">watch link</a>
            </p>
          </>
        )}
        <ol className="space-y-1 text-sm">
          {data.fields.map((f, i) => (
            <li key={f.key} className={i === active && !watch ? "font-semibold" : ""}>
              {f.answer?.confirmed ? "✓" : f.answer?.value ? "•" : "○"} {f.key}
              {f.answer?.value && <span className="text-stone-600">: {f.answer.value}{f.answer.quote && ` ← "${f.answer.quote}"`}</span>}
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}

type FieldRow = NonNullable<ReturnType<typeof useQuery<typeof api.sessions.get>>>["fields"][number];

function Turn({ id, lang, voice, confirmPhrase, field, onNext }: { id: Id<"sessions">; lang: Lang; voice: boolean; confirmPhrase: string; field: FieldRow; onNext: () => void }) {
  const answer = useAction(api.voice.answer);
  const speak = useAction(api.voice.speak);
  const typeAnswer = useMutation(api.sessions.typeAnswer);
  const confirm = useMutation(api.sessions.confirm);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const rec = useRef<MediaRecorder | null>(null);

  const run = async (label: string, fn: () => Promise<unknown>) => {
    setBusy(label); setErr(null);
    try { await fn(); } catch (e) { setErr(e instanceof ConvexError ? String(e.data) : "Something went wrong. Try again or type the answer."); console.error(e); } finally { setBusy(null); }
  };
  const play = (text: string) =>
    run("Speaking", async () => {
      const b64 = await speak({ text, lang });
      await new Audio(`data:audio/wav;base64,${b64}`).play();
    });

  const toggleRecord = async () => {
    if (rec.current) return rec.current.stop();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const r = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    r.ondataavailable = (e) => chunks.push(e.data);
    r.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      rec.current = null;
      const blob = new Blob(chunks, { type: r.mimeType });
      void run("Listening", async () => answer({ sessionId: id, field: field.key, audio: await blob.arrayBuffer(), mime: r.mimeType }));
    };
    rec.current = r;
    r.start();
    setBusy("Recording");
    setTimeout(() => r.state === "recording" && r.stop(), 25000); // Saaras REST takes clips under 30 s
  };

  const a = field.answer;
  const readback = `${a?.value}. ${confirmPhrase}`;
  return (
    <div className="space-y-3 rounded border border-stone-300 bg-white p-4">
      <p className="text-xl" dir="auto">{field.ask}</p>
      <div className="flex flex-wrap gap-2">
        {voice && <button className="rounded border px-3 py-2" disabled={!!busy && busy !== "Recording"} onClick={() => void play(field.ask)}>🔊 Ask</button>}
        <button className="rounded bg-orange-700 px-4 py-2 text-white" disabled={!!busy && busy !== "Recording"} onClick={() => void toggleRecord()}>
          {busy === "Recording" ? "■ Stop" : "🎤 Answer"}
        </button>
      </div>
      {busy && <p className="text-sm text-stone-600">{busy}...</p>}
      {err && <p className="text-sm text-red-700">{err}</p>}
      {field.rejected && <p className="text-sm text-red-700">Not written: {field.rejected.reason}. Please answer again.{field.rejected.transcript && ` Heard: "${field.rejected.transcript}"`}</p>}
      {a?.value && (
        <div className="space-y-2">
          <p>Heard <b>{a.value}</b> from "{a.quote}"</p>
          <div className="flex gap-2">
            {voice && <button className="rounded border px-3 py-2" onClick={() => void play(readback)}>🔁 Read back</button>}
            <button className="rounded bg-green-700 px-3 py-2 text-white" onClick={() => void confirm({ sessionId: id, field: field.key }).then(onNext)}>✓ Correct</button>
          </div>
        </div>
      )}
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void typeAnswer({ sessionId: id, field: field.key, text: typed }); setTyped(""); }}>
        <input className="flex-1 rounded border px-2 py-1" placeholder="or type it" value={typed} onChange={(e) => setTyped(e.target.value)} />
        <button className="rounded border px-3">Type</button>
      </form>
    </div>
  );
}
