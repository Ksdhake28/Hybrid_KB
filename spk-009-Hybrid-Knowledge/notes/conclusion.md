# Conclusion & Recommendations — Hybrid Knowledge Base Spike

> **Spike:** SPK-009 | **Date:** 11 Feb 2026 | **Status:** Complete

---

## Decision Matrix

| Decision | Area | Notes |
|:--------:|:-----|:------|
| ✅ **Adopt** | **Hybrid Architecture** | The hybrid approach (System Prompt + Native KB + Custom Store) is the right design. Each store serves a distinct purpose that the others cannot replace. |
| ✅ **Adopt** | **Native KB for standard documents** | ElevenLabs Native KB handles ~80% of use cases — prose, policies, FAQs, instructions. Zero infrastructure, managed chunking, and real SDK integration proved reliable across all test uploads. |
| ✅ **Adopt** | **System Prompt injection for critical constraints** | Dense policy text (must/shall/prohibited) injected into the prompt eliminates hallucination on non-negotiable rules. At current scale (10.6% of 60K limit), there is zero latency impact. |
| 🔁 **Iterate** | **Custom Vector Store** | The bag-of-words approach proved the architecture works but retrieval quality is too low for production (max cosine score ~0.25, wrong results on semantic queries). Replace with proper embeddings. |
| 🔁 **Iterate** | **Heuristic accuracy** | The 30% table-detection threshold fixes false positives but is still regex-based. Edge cases (legal contracts, comma-heavy prose) will need tuning or ML classification. |
| 🔁 **Iterate** | **Chunking strategy** | Heading-based splitting creates micro-chunks (22 chars) that add retrieval noise. Needs minimum-size merging and sentence-aware splitting. |
| 🚫 **Reject** | **Replacing Native KB entirely** | Not recommended. Native KB provides managed infrastructure, built-in retrieval at agent runtime, and requires no embedding model costs. Custom store should complement it, not replace it. |

---

## Final Architecture Recommendation

### Keep Native KB as the primary store

The ElevenLabs Native KB should remain the **default destination** for most documents because:

1. **Zero infrastructure** — No vector DB to host, no embedding model to pay for
2. **Built-in retrieval** — ElevenLabs handles chunking and retrieval during agent conversations automatically
3. **Proven reliability** — Every test upload succeeded via the real SDK (`createKnowledgeBaseTextDocument`)
4. **80% coverage** — Standard documents (prose, policies, manuals, FAQs) work well with native chunking

### Use System Prompt injection for non-negotiable rules

Documents containing critical constraints (must/shall/required/prohibited) should be **dual-stored**: injected into the System Prompt AND stored in Native KB.

- **Why?** The System Prompt guarantees the agent sees these rules on every turn — no retrieval needed, no chance of missing them
- **Scaling limit:** Monitor prompt cache utilization. Above 50K chars (~12,500 tokens), consider prioritizing only the highest-priority constraints

### Build Custom Store for structured/tabular data only

The Custom Vector Store should handle the **20% of content** that Native KB handles poorly:

- CSV/tabular data (detected by the ≥30% table-line heuristic)
- Large reference documents exceeding the prompt threshold
- Content requiring custom chunking (heading-aware, table-preserving)

**Before production:** Replace bag-of-words with a real embedding model to achieve meaningful similarity scores (>0.70 target vs current ~0.25 max).

---

## Priority Action Items

| Priority | Action | Effort | Impact |
|:--------:|:-------|:------:|:------:|
| **P0** | Replace BoW with embedding model (e.g., `text-embedding-3-small`) | Medium | High — fixes retrieval quality entirely |
| **P1** | Add content deduplication (hash-based) to custom store | Low | Medium — prevents duplicate chunks in results |
| **P1** | Merge micro-chunks (<50 chars) with following section | Low | Medium — reduces noise in vector retrieval |
| **P2** | Add end-to-end retrieval benchmark via ElevenLabs agent | Medium | Medium — validates actual response quality |
| **P2** | Implement prompt cache priority scoring | Low | Low now, High at scale — needed when approaching 60K limit |
| **P3** | Evaluate ML-based content classifier to replace regex heuristics | High | Medium — diminishing returns for current use cases |

---

## Bottom Line

> **Do NOT abandon Native KB.** It covers 80% of use cases with zero infrastructure overhead. **DO invest in the Custom Store** for the remaining 20% (structured data, semantic search) by upgrading from bag-of-words to proper embeddings. The hybrid architecture with heuristic routing is the right approach — the Brain just needs sharper tools.
