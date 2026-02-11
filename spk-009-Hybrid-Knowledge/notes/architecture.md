# Architecture: Upload → Parser → Storage/Prompt → Retrieval

```mermaid
flowchart LR
  U[Upload UI (Next.js)] -->|POST /ingest| F[Fastify Backend]
  subgraph Ingestion
    F --> P[Parser + Chunker]
    P --> H[Heuristic Router]
    H -->|Prompt Injection| S[System Prompt Cache]
    H -->|Store| R1[Native KB (11Labs)]
    H -->|Store| R2[Custom Vector Store]
  end
  subgraph Retrieval
    Q[Query UI] -->|GET /query?mode=native| R1
    Q -->|GET /query?mode=custom| R2
    Q -->|GET /query?mode=hybrid| S
    Q -->|hybrid also queries| R2
  end
```

Key Components:
- Parser: Extract text; structure-aware chunking when possible
- Heuristic: Decides Prompt vs Storage based on density (policy terms), table-likeness (>=30% of lines), and token limit
- System Prompt Cache: Maintains current "God Mode" constraints (rotates by recency or pinning)
- Native KB Adapter: API client for ElevenLabs KB
- Custom Store: Vector DB adapter (default in-memory cosine similarity for POC)