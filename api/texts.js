import { index, embed } from "./_lib.js";

export default async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const r = await index.range({ cursor: "0", limit: 100, includeMetadata: true });
      return res.json(r.vectors.map((v) => ({ id: v.id, text: v.metadata.text })));
    }
    if (req.method === "POST") {
      const text = (req.body?.text || "").trim();
      if (!text) return res.status(400).json({ error: "Text is required." });
      if (text.length > 2000) return res.status(400).json({ error: "Max 2000 characters." });
      const vector = await embed(text);
      const id = crypto.randomUUID();
      await index.upsert({ id, vector, metadata: { text } });
      return res.json({ id, text });
    }
    if (req.method === "DELETE") {
      await index.delete(req.query.id);
      return res.json({ ok: true });
    }
    res.status(405).end();
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Something went wrong. Check server logs." });
  }
}
