# Cosine Similarity with Gemini Embedding 2

React (Vite) frontend + Vercel serverless API + Upstash Vector database.

- Embeddings: `gemini-embedding-2` (768 dims), called **only from the server** (`api/_lib.js`).
- Vector DB: [Upstash Vector](https://upstash.com/) index, 768 dimensions, cosine metric. Each record stores the vector plus `{ text }` metadata.
- The browser only talks to `/api/texts` and `/api/similarity`; it never sees any key.

## Setup
1. Create an Upstash Vector index: **Dimensions 768, Metric COSINE**. Copy its REST URL and token.
2. Create a Gemini API key at https://aistudio.google.com/apikey
3. `cp .env.example .env` and fill in the three values (`.env` is git-ignored).
4. `npm install -g vercel && npm install && vercel dev`

## Deploy
Push to GitHub, import the repo in Vercel, add the same three variables under
Project Settings > Environment Variables, then deploy.
