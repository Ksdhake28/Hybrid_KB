# Integration: API Keys and Storage Paths

This spike supports a Hybrid Knowledge pipeline with optional integrations. Below are the keys, where to get them, and how to configure storage paths.

## Backend Env Vars (`/backend/.env`)
- `PORT`: Server port (default `4000`).
- `PROMPT_CHAR_LIMIT`: Max characters in System Prompt cache (default `60000`).
- `ELEVENLABS_API_KEY`: Your ElevenLabs API key.
- `ELEVENLABS_KB_ID`: Knowledge Base ID to target.
- `CUSTOM_STORE_PATH`: Path to persist Custom Vector Store index (default `./data/custom_store.json`).
- `LOGS_DIR`: Directory for metrics and transcripts (default `./logs`).

Create a `.env` from `.env.example`:
```
copy backend\.env.example backend\.env
```
Then update values as needed.

## ElevenLabs API Key and KB ID
- Where to get API Key:
  - Sign in to ElevenLabs → Profile/Settings → API Keys → Create key.
- Where to get Knowledge Base ID:
  - ElevenLabs Dashboard → Knowledge Base → Create or open KB → Copy its ID from URL or KB details.
- Configure:
  - In `backend/.env`: set `ELEVENLABS_API_KEY` and `ELEVENLABS_KB_ID`.

Note: This spike uses the real ElevenLabs SDK (`elevenlabs` v1.59.0) via `createKnowledgeBaseTextDocument`. API key and KB ID must be set for uploads to work.

## Custom Vector Store
- Default: In-memory bag-of-words with cosine similarity + JSON persistence at `CUSTOM_STORE_PATH`.
- This is the only store implemented in this spike. For production, replace the BoW approach with a proper embedding-based vector database.

## Windows Setup Tips
- Temporarily set env in CMD:
```
set ELEVENLABS_API_KEY=sk_... 
set ELEVENLABS_KB_ID=kb_...
set PORT=4000
npm start
```
- Temporarily set env in PowerShell:
```
$env:ELEVENLABS_API_KEY="sk_..."
$env:PORT=4000
npm start
```
- Persist env (CMD):
```
setx ELEVENLABS_API_KEY "sk_..."
```
- Paths with spaces or apostrophes (OneDrive): wrap entire path in quotes; or use alternative directories for local dev to avoid ACL/EPERM issues.

## Frontend Env (Next.js) — optional
- Create `frontend/.env.local`:
```
NEXT_PUBLIC_BACKEND_URL=http://localhost:4002
```
- In your Next.js app, use `process.env.NEXT_PUBLIC_BACKEND_URL` to call the backend.

## Logs and Data
- Logs written to `LOGS_DIR` (default `/logs`) — metrics and transcripts.
- Custom store persisted to `CUSTOM_STORE_PATH` — a JSON file; safe to delete if you want a fresh index.

## Switch Between Modes
- Hybrid mode uses prompt constraints + custom store: `GET /query?mode=hybrid&question=...`
- Native mode uses ElevenLabs KB adapter (simulated for this spike): `GET /query?mode=native&question=...`
- Custom mode uses the JSON-backed vector store: `GET /query?mode=custom&question=...`