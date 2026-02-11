# Strategy: Hybrid Knowledge Brain

Goal: Maximize agent accuracy, minimize hallucinations, and balance latency by combining System Prompt injection for critical constraints with RAG for reference details.

## When to Use What
- Use Prompt Injection (God Mode) when:
  - Content is small-to-medium (≤ 15k tokens total and ≤ model context window)
  - Information is non-negotiable: policies, constraints, style guides, domain invariants
  - Latency trade-off is acceptable (e.g., cost of initial prompt is small vs. recurring retrieval)
- Use Native Knowledge Base (ElevenLabs) when:
  - You want managed storage, fast setup, and acceptable default chunking
  - Content formats match the native parser; chunking boundaries aren’t critical
  - Retrieval latency and operational simplicity take priority
- Use Custom Store (Vector DB) when:
  - You need custom chunking (semantic, table-aware, hierarchical chunking)
  - You require parent-child retrieval, multi-hop answers, or document structure awareness
  - You want retrieval tuned via embeddings, metadata, and advanced ranking

## Hybrid Routing Heuristics
- If `storageStrategy` is forced ('native'/'custom'/'prompt'), use that override directly.
- If hybrid (auto): the Brain checks 3 signals:
  - **Dense?** Average line length > 80 chars OR contains policy terms (must/shall/required/prohibited)
  - **Table-like?** ≥30% of non-empty lines have 3+ commas or 2+ pipe characters
  - **Within limit?** Total chars < `promptThreshold × 4` (default 8000 tokens = ~32K chars)
- Dense + within limit → System Prompt injection candidate
- No tables → Native KB candidate  
- Tables OR exceeds limit → Custom Vector Store candidate

## Chunking Strategies (Implemented)
- Hybrid chunking in `parsers.js`:
  - Step 1: Split by headings/sections (heading-based)
  - Step 2: Split oversized segments into fixed-size chunks with configurable overlap
  - Configurable: `chunkSize` (default 1200 chars), `chunkOverlap` (default 200 chars)
- Known limitation: Heading-only chunks (< 50 chars) create noise in vector retrieval

## Retrieval Modes
- Pure Native RAG: Query ElevenLabs KB API; accept returned context.
- Pure Custom RAG: Query vector store; use parent-child expansion; rank by cosine similarity.
- Hybrid: Inject core constraints into System Prompt; retrieve references from store; combine answers.

## Metrics & Validation
- Accuracy (exact/partial match vs. ground truth answers)
- Latency (ingestion time, retrieval time, total response time)
- Robustness (multi-hop questions; table integrity; code and math snippets)

## Recommendations (Draft)
- Adopt Hybrid for domains with strict constraints and large reference sets.
- Use Native KB for rapid prototyping and low-stakes contexts.
- Use Custom RAG for production-grade, structure-sensitive retrieval (tables, multi-hop).