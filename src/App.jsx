import { useEffect, useState } from "react";

const api = async (url, opts) => {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...opts,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
};

export default function App() {
  const [texts, setTexts] = useState([]);
  const [pairs, setPairs] = useState([]);
  const [input, setInput] = useState("");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const refresh = async () => {
    const [t, p] = await Promise.all([api("/api/texts"), api("/api/similarity")]);
    setTexts(t);
    setPairs(p);
  };

  useEffect(() => {
    refresh().catch((e) => setError(e.message));
  }, []);

  const run = async (fn) => {
    setBusy(true);
    setError("");
    try { await fn(); } catch (e) { setError(e.message); }
    setBusy(false);
  };

  const add = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    run(async () => {
      await api("/api/texts", { method: "POST", body: JSON.stringify({ text: input }) });
      setInput("");
      setResult(null);
      await refresh();
    });
  };

  const remove = (id) =>
    run(async () => {
      await api(`/api/texts?id=${id}`, { method: "DELETE" });
      if (a === id) setA("");
      if (b === id) setB("");
      setResult(null);
      await refresh();
    });

  const compare = () =>
    run(async () => setResult(await api(`/api/similarity?a=${a}&b=${b}`)));

  return (
    <main>
      <header>
        <h1>How close in meaning?</h1>
        <p>Add sentences, then compare them. Scores are cosine similarity of Gemini Embedding 2 vectors (1 = same meaning, 0 = unrelated).</p>
      </header>

      {error && <div className="error" role="alert">{error}</div>}

      <section>
        <h2>Your texts</h2>
        <form onSubmit={add} className="row">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a sentence or phrase"
            aria-label="New text"
            maxLength={2000}
          />
          <button disabled={busy || !input.trim()}>{busy ? "Working…" : "Add text"}</button>
        </form>
        {texts.length === 0 ? (
          <p className="muted">No texts yet. Add at least two to compare them.</p>
        ) : (
          <ul className="texts">
            {texts.map((t) => (
              <li key={t.id}>
                <span>{t.text}</span>
                <button className="ghost" onClick={() => remove(t.id)} disabled={busy} aria-label={`Delete ${t.text}`}>Delete</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Compare two texts</h2>
        <div className="row">
          <select value={a} onChange={(e) => { setA(e.target.value); setResult(null); }} aria-label="First text">
            <option value="">First text</option>
            {texts.map((t) => <option key={t.id} value={t.id}>{t.text}</option>)}
          </select>
          <select value={b} onChange={(e) => { setB(e.target.value); setResult(null); }} aria-label="Second text">
            <option value="">Second text</option>
            {texts.map((t) => <option key={t.id} value={t.id}>{t.text}</option>)}
          </select>
          <button onClick={compare} disabled={busy || !a || !b || a === b}>Compare</button>
        </div>
        {a && a === b && <p className="muted">Pick two different texts.</p>}
        {result && (
          <div className="score-big">
            <strong>{result.score.toFixed(4)}</strong>
            <span>“{result.a}” and “{result.b}”</span>
          </div>
        )}
      </section>

      <section>
        <h2>All pairs, highest first</h2>
        {pairs.length === 0 ? (
          <p className="muted">Add two or more texts to see pairwise scores.</p>
        ) : (
          <ol className="pairs">
            {pairs.map((p, i) => (
              <li key={i}>
                <div className="bar" style={{ width: `${Math.max(0, p.score) * 100}%` }} />
                <span className="score">{p.score.toFixed(4)}</span>
                <span className="pair">{p.a} <em>vs</em> {p.b}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
