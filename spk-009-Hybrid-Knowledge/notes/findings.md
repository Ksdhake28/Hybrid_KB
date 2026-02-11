# Findings & Observations — Hybrid Knowledge Base Spike

> **Date:** 11 Feb 2026  
> **Test Corpus:** 6 documents (policies, CSV, meeting notes, JSON, markdown tables, agent instructions)  
> **Config:** chunkSize=1000, chunkOverlap=200, promptThreshold=6000 tokens  

---

## 1. Heuristic Routing — Accuracy

### Finding: Single-line comma detection caused false positives

The original `hasTableLikeContent()` fired on *any* line with 3+ commas. A casual attendee list like `"Sarah, Michael, Priya, David"` was enough to classify an entire meeting-notes file as "tabley", routing it away from Native KB into the Vector Store.

**Before fix (v1):**
```
3_meeting_notes.txt → tabley=true  → Vector DB    ❌ Wrong
1_company_policy.txt → tabley=true → Vector DB    ❌ Wrong (comma in compound sentences)
```

**After fix (v2 — require ≥30% of lines to be table-like):**
```
3_meeting_notes.txt → tabley=false → Native KB     ✅ Correct
1_company_policy.txt → tabley=false → Prompt + KB  ✅ Correct
2_employee_data.csv → tabley=true  → Vector DB     ✅ Correct (100% CSV lines)
5_product_comparison.md → tabley=true → Vector DB  ✅ Correct (pipe tables >30%)
```

> [!IMPORTANT]
> **Recommendation:** For production, consider ML-based content classification instead of regex heuristics. Even the 30% threshold can fail on edge cases (e.g., a legal contract with many comma-separated clauses).

---

## 2. Chunking Evaluation

### Finding: Heading-based chunking produces highly uneven chunks

The hybrid chunker splits by markdown headings first, then by fixed-size. This creates very uneven chunk distributions:

| File | Chunks | Avg Size | Min | Max | Spread |
|:-----|:------:|:--------:|:---:|:---:|:------:|
| 1_company_policy.txt | 2 | 710 | 420 | 1000 | 2.4x |
| 3_meeting_notes.txt | 6 | 93 | 18 | 177 | 9.8x |
| 5_product_comparison.md | 7 | 238 | 22 | 877 | 39.9x |
| 6_agent_instructions.txt | 6 | 279 | 151 | 381 | 2.5x |

The product comparison markdown had a **39.9x spread** between smallest (22 chars — just a heading) and largest chunk (877 chars). Tiny heading-only chunks add noise to vector retrieval without carrying useful semantic content.

> [!TIP]
> **Recommendation:** Merge heading-only chunks (< 50 chars) with the following section chunk to eliminate noise. This would reduce the 7 chunks to ~4 meaningful ones.

---

## 3. Retrieval Quality — Bag-of-Words Limitations

### Finding: Cosine similarity scores are uniformly low (~0.14–0.26)

Tested 3 queries against the custom vector store:

| Query | Top Result | Score | Relevant? |
|:------|:-----------|:-----:|:---------:|
| "What is the password rotation policy?" | 1_company_policy.txt | 0.2073 | ✅ Yes |
| "Who is Sarah Johnson?" | 3_meeting_notes.txt | 0.2236 | ⚠️ Partial — found "Sarah" but no "Johnson" in corpus |
| "What are the escalation rules?" | 3_meeting_notes.txt | 0.1865 | ❌ Wrong — should match 6_agent_instructions.txt |

**Key issues:**
1. **Low score ceiling** — Bag-of-words cosine tops out at ~0.25 even for correct matches. There's no semantic understanding, only word overlap.
2. **Duplicate chunks returned** — Meeting notes appeared 3x in results because the same content was uploaded multiple times during testing. The store lacks deduplication.
3. **No semantic understanding** — "escalation rules" doesn't match "Billing disputes exceeding $500 must be escalated" because the words don't overlap enough.

> [!CAUTION]
> **Recommendation:** The bag-of-words approach is adequate for this spike's proof-of-concept but is NOT suitable for production. Replace with proper embeddings (e.g., OpenAI `text-embedding-3-small` or a local model) for meaningful similarity scores (>0.7 for good matches).

---

## 4. Native KB vs Custom Store — Latency

### Finding: Both stores are sub-millisecond for this corpus size

| Strategy | Avg Latency | Notes |
|:---------|:-----------:|:------|
| Native (ElevenLabs) | <1ms | Health-check only. Actual retrieval happens at agent runtime. |
| Custom (in-memory) | ~1ms | Bag-of-words vectorization + cosine over all documents. |
| Hybrid (prompt + custom) | ~1ms | Prompt cache read + vector query combined. |

At the current corpus size (~6K chars in custom store, ~6K in prompt cache), latency differences are negligible. Meaningful latency comparisons require:
- **10K+ documents** in the custom store
- **50K+ chars** in the prompt cache (approaching the 60K limit)
- **Real ElevenLabs retrieval** (not just health checks)

> [!NOTE]
> The native KB latency metric is misleading — it only measures the health-check round-trip, not actual RAG retrieval latency. ElevenLabs performs retrieval internally during agent conversations, which is not benchmarkable via the API.

---

## 5. System Prompt Injection — Trade-offs

### Finding: Dense policy text is correctly prioritized for prompt injection

The heuristic correctly identifies policy-laden documents (containing "must", "shall", "required", "prohibited") as candidates for system prompt injection:

| File | Dense? | Injected? | Tokens | Rationale |
|:-----|:------:|:---------:|:------:|:----------|
| 1_company_policy.txt | ✅ | ✅ | ~355 | "must", "shall", "prohibited" detected |
| 6_agent_instructions.txt | ✅ | ✅ | ~418 | "must", "shall", "required" detected |
| 3_meeting_notes.txt | ❌ | ❌ | ~140 | Casual language, short lines |
| 2_employee_data.csv | ❌ | ❌ | ~47 | Tabular data, no policy terms |

**Prompt cache utilization after full test upload:**
- 5 entries, 6,341 / 60,000 chars used (10.6%)
- At this utilization level, prompt injection has zero latency impact

> [!WARNING]
> **Scaling concern:** At 50K+ chars (approaching the 60K limit), injecting all policy text would add ~12,500 tokens to every API call. This would increase per-call cost by ~$0.01 (GPT-4 class) and add 300–600ms to first-token latency. Consider prioritizing only the most critical constraints.

---

## 6. Strategy Override System — Validation

### Finding: All 4 strategy overrides work correctly

Tested each strategy override and verified correct routing:

```
storageStrategy: "hybrid"  → Brain heuristic decides   ✅
storageStrategy: "native"  → forced-native              ✅
storageStrategy: "custom"  → forced-custom              ✅
storageStrategy: "prompt"  → forced-prompt              ✅
```

The override system cleanly bypasses heuristics, which is essential for A/B testing different storage strategies with the same document set.

---

## Summary of Recommendations

| Area | Current State | Recommended Improvement |
|:-----|:-------------|:-----------------------|
| Content classification | Regex heuristics (30% threshold) | ML-based classifier or configurable rules |
| Chunking | Heading + fixed-size, uneven | Merge micro-chunks (<50 chars), sentence-aware splitting |
| Vector similarity | Bag-of-words cosine (~0.20 max) | Use embedding models (target >0.70 for matches) |
| Deduplication | None — duplicate uploads create duplicates | Content hashing before storing |
| Prompt cache | 60K char limit, no eviction | LRU eviction, priority scoring by document type |
| Native KB benchmark | Health-check only | Integrate with ElevenLabs agent for end-to-end retrieval timing |
