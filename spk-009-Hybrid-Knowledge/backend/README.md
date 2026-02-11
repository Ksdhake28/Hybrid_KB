# Fastify Backend (Hybrid Knowledge Brain)

Implements the ingestion pipeline and retrieval modes:
- Ingestion: Upload → Parser → Heuristic Router → Storage (Prompt/Native/Custom)
- Retrieval: Native, Custom, and Hybrid modes

## Run
1. Install deps: `npm install`
2. Start: `npm start`
3. Dev (auto-reload not included): `npm run dev`

Server listens on `http://localhost:4000` by default.

## Endpoints
- POST `/ingest` (multipart) — accepts files; routes per heuristic
- GET `/query?mode=native|custom|hybrid&question=...` — retrieves context and composes an answer stub

## Environment
- `PORT` (default `4000`)
- `PROMPT_CHAR_LIMIT` (default `60000` chars; ~15k tokens) — cap for System Prompt cache
- `ELEVENLABS_API_KEY` (optional) — enable native KB adapter (simulated in POC if absent)

## Notes
- This POC avoids heavy dependencies; parsing for `.txt`, `.md`, `.csv`, `.json` only.
- Custom vector store uses a simple bag-of-words cosine similarity.
- Native KB adapter is pluggable; real API calls can replace the stub.