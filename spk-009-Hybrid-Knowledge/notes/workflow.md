# Hybrid Knowledge Injection — Project Workflow

## Overview

This project implements the **Brain** of an ElevenLabs Conversational AI agent. It intelligently routes uploaded documents to one of three knowledge storage destinations based on configurable heuristics.

---

## Architecture

```
┌─────────────────┐       ┌─────────────────────┐       ┌──────────────────────────┐
│   Frontend UI   │──────▶│   Fastify Backend    │──────▶│   Storage Destinations   │
│   (Next.js)     │       │   POST /ingest       │       │                          │
│                 │       │                      │       │  1. System Prompt Cache   │
│  Upload Tab     │       │  ┌──────────────┐    │       │  2. ElevenLabs Native KB  │
│  Configure Tab  │       │  │  Parser      │    │       │  3. Custom Vector Store   │
│  Benchmark Tab  │       │  │  (PDF/TXT/MD/│    │       │     (In-Memory BoW)       │
│                 │       │  │   JSON/CSV/  │    │       └──────────────────────────┘
│                 │       │  │   DOCX)      │    │
│                 │       │  └──────┬───────┘    │
│                 │       │         │            │
│                 │       │  ┌──────▼───────┐    │
│                 │       │  │  Heuristics  │    │
│                 │       │  │  (The Brain) │    │
│                 │       │  └──────────────┘    │
│                 │       └─────────────────────┘
└─────────────────┘
```

---

## Data Flow: Upload → Route → Store

### Step 1: File Upload
- User selects file(s) in the **Upload Tab** (supports PDF, TXT, MD, JSON, CSV, DOCX)
- User picks a **Strategy**: Auto, Native KB, System Prompt, or Vector DB
- Frontend sends `POST /ingest` with multipart form (config + files)

### Step 2: Parsing
- Backend receives file buffer
- `parsers.js` detects file type by extension/MIME:
  - `.pdf` → extracted via `pdf-parse`
  - `.json` → pretty-printed
  - `.csv` / `.txt` / `.md` → read as UTF-8 text
- Text is **chunked** using hybrid strategy:
  - First splits by headings/sections
  - Then splits oversized segments into fixed-size chunks with configurable overlap
- Returns: `{ text, chunks[], chunkingMetrics }`

### Step 3: Routing (The Brain)
`heuristics.js` decides where to store the document:

| Condition | Route | Reason |
|:---|:---|:---|
| `storageStrategy = 'native'` | Native KB only | User forced |
| `storageStrategy = 'prompt'` | System Prompt only | User forced |
| `storageStrategy = 'custom'` | Vector Store only | User forced |
| `storageStrategy = 'hybrid'` | Auto-decided: | |
| — Text fits token limit AND is dense | → System Prompt | Critical constraints |
| — No table-like content | → Native KB | Standard documents |
| — Has tables OR exceeds limit | → Vector Store | Structured/large data |

**Density** = average line length > 80 chars OR contains policy terms (must/shall/required/prohibited).
**Table-like** = ≥30% of non-empty lines have 3+ commas or 2+ pipe characters.

### Step 4: Storage
- **System Prompt Cache**: In-memory array with FIFO eviction at `PROMPT_CHAR_LIMIT` (default 60k chars)
- **ElevenLabs Native KB**: Real API upload via `elevenlabs` SDK v1.59.0 (`createKnowledgeBaseTextDocument`)
- **Custom Vector Store**: In-memory bag-of-words with cosine similarity, persisted to `data/custom_store.json`

### Step 5: Response
Backend returns per-file:
- Route decision (which stores were used)
- Chunking metrics (chunk count, avg/min/max size, estimated tokens)
- Outcome details (success/failure per store)

---

## How to Run

### Prerequisites
- Node.js v20+
- ElevenLabs API key with `convai_read` + `convai_write` permissions

### Backend
```bash
cd backend
npm install
# Configure .env with your ELEVENLABS_API_KEY
npm run dev
# Runs on http://localhost:4000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

---

## UI Tabs

| Tab | Purpose |
|:---|:---|
| **01_UPLOAD** | Upload files, select strategy, see routing + chunking results |
| **02_CONFIGURE** | Set storage strategy, chunk size, overlap, prompt threshold |
| **03_BENCHMARK** | Run real timed benchmarks against each store + query knowledge |

---

## Evaluating Chunking

After uploading a file, the console shows:
```
📄 document.pdf: Routed to [Native KB]
   📊 Chunks: 12 | Avg: 1100 chars | Min: 340 | Max: 1200 | ~3500 tokens
   🧠 Heuristic: dense=true, tabley=false, withinLimit=true
```

Adjust chunking behavior in **02_CONFIGURE**:
- **Chunk Size**: Max characters per chunk (default 1200)
- **Chunk Overlap**: Characters shared between consecutive chunks (default 200)
- **Prompt Threshold**: Token limit for prompt injection candidates (default 8000 tokens)

---

## API Endpoints

| Method | Path | Description |
|:---|:---|:---|
| `POST` | `/ingest` | Upload files with strategy config |
| `GET` | `/query?question=...&mode=hybrid` | Query knowledge stores |
| `POST` | `/benchmark/:strategy` | Run timed benchmark |
| `GET/POST` | `/config` | Get/set runtime configuration |
| `POST` | `/report` | Generate spike report (Markdown) |
| `GET` | `/health` | Backend health + prompt cache stats |
| `GET` | `/kb/health` | ElevenLabs KB connectivity check |
| `GET` | `/ui` | Lightweight built-in HTML UI |
