import { index, cosine } from "./_lib.js";

// GET /api/similarity?a=<id>&b=<id>  -> one score
// GET /api/similarity                -> all pairs, highest first
export default async function handler(req, res) {
  try {
    const { a, b } = req.query;
    if (a && b) {
      const [va, vb] = await index.fetch([a, b], { includeVectors: true, includeMetadata: true });
      if (!va || !vb) return res.status(404).json({ error: "Text not found." });
      return res.json({
        a: va.metadata.text,
        b: vb.metadata.text,
        score: cosine(va.vector, vb.vector),
      });
    }
    const r = await index.range({ cursor: "0", limit: 100, includeVectors: true, includeMetadata: true });
    const items = r.vectors;
    const pairs = [];
    for (let i = 0; i < items.length; i++)
      for (let j = i + 1; j < items.length; j++)
        pairs.push({
          a: items[i].metadata.text,
          b: items[j].metadata.text,
          score: cosine(items[i].vector, items[j].vector),
        });
    pairs.sort((x, y) => y.score - x.score);
    res.json(pairs);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Something went wrong. Check server logs." });
  }
}
