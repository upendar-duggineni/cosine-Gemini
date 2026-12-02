# Cosine Similarity with Gemini Embedding 2

A React app that measures how close in meaning two texts are. It generates embeddings with **Gemini Embedding 2**, stores them in a **vector database**, and shows the cosine similarity between any two texts, plus a ranked list of every pair.

**Live demo:** https://cosine-gemini.vercel.app
**Repository:** https://github.com/upendar-duggineni/cosine-Gemini

## Features

- Add as many texts (words, phrases or sentences) as you like, and delete any of them.
- Each text is embedded with `gemini-embedding-2` and saved in Upstash Vector together with its original text.
- Pick any two texts to see their cosine similarity score.
- View all pairwise scores sorted from highest to lowest, with a bar showing each score.

## How it works

1. You add a text. The browser sends it to `/api/texts`.
2. The serverless function calls the Gemini API and gets a 768-dimension embedding.
3. The text and its embedding are stored in the Upstash Vector index.
4. `/api/similarity` reads the stored vectors and computes cosine similarity between them: `dot(a, b) / (|a| * |b|)`.

A score close to 1 means the texts have a similar meaning. Lower scores mean they are less related. Gemini embeddings rarely give scores near 0, so compare the ranking rather than the raw number.

## Tech stack

| Part | Choice |
| --- | --- |
| Frontend | React + Vite |
| Backend | Vercel serverless functions (`api/`) |
| Embeddings | Gemini Embedding 2 (`gemini-embedding-2`, 768 dimensions) |
| Vector database | Upstash Vector (768 dimensions, cosine metric) |
| Hosting | Vercel |

## Security

The Gemini API key is only used inside the serverless functions and is read from environment variables. It is never sent to the browser and never committed to Git. `.env` files are listed in `.gitignore`.

## Project structure

```
api/
  _lib.js          Gemini call, Upstash client, cosine function
  texts.js         List, add and delete texts
  similarity.js    One pair score, or all pairs sorted
src/
  App.jsx          User interface
  styles.css
.env.example       Names of the required variables (no values)
```

## Run locally

1. Create an Upstash Vector index with **768 dimensions** and the **COSINE** metric.
2. Get a Gemini API key from https://aistudio.google.com/apikey
3. Copy `.env.example` to `.env` and fill in:
   ```
   GEMINI_API_KEY=
   UPSTASH_VECTOR_REST_URL=
   UPSTASH_VECTOR_REST_TOKEN=
   ```
4. Install and start with the Vercel runtime (plain `npm run dev` does not run the API):
   ```
   npm install
   npx vercel dev
   ```

## Deploy

1. Push the repository to GitHub.
2. In Vercel, choose Add New > Project and import the repository. Leave Root Directory empty.
3. Add the three environment variables above under Settings > Environment Variables.
4. Deploy. Redeploy after changing any variable.
