# Benchmark & Query Evidence Logs
# Generated: 2026-02-11T20:21:38+05:30

## Benchmark Results (3 runs averaged)

### Native KB
- Avg latency: <1ms
- Connected: true
- Mode: real-sdk
- Note: Measures health-check round-trip only

### Custom Store (Bag-of-Words)
- Avg latency: ~1ms
- Results: 5
- Top score: 0.2073
- Note: In-memory cosine similarity

### Hybrid (Prompt Cache + Custom)
- Avg latency: ~1ms
- Prompt cache: 0 chars (empty after restart)
- Custom results: 5

---

## Query Test Results

### Q1: "What is the password rotation policy?"
| Rank | Source | Score | Relevant? |
|------|--------|-------|-----------|
| #1 | 1_company_policy.txt | 0.2073 | ✅ |
| #2 | 3_meeting_notes.txt | 0.1703 | ❌ |
| #3 | 3_meeting_notes.txt | 0.1703 | ❌ dup |
| #4 | 3_meeting_notes.txt | 0.1703 | ❌ dup |
| #5 | 1_company_policy.txt (chunk2) | 0.1640 | ✅ |

### Q2: "Who is Sarah Johnson?"
| Rank | Source | Score | Relevant? |
|------|--------|-------|-----------|
| #1 | 3_meeting_notes.txt | 0.2236 | ⚠️ "Sarah" found, no "Johnson" |
| #2-3 | 3_meeting_notes.txt | 0.2236 | duplicates |
| #4-5 | test_custom.txt | 0.1890 | ❌ irrelevant |

### Q3: "What are the escalation rules?"
| Rank | Source | Score | Relevant? |
|------|--------|-------|-----------|
| #1 | 3_meeting_notes.txt | 0.1865 | ❌ wrong |
| #2-3 | 3_meeting_notes.txt | 0.1865 | duplicates |
| #4 | 1_company_policy.txt | 0.1767 | ⚠️ partial |
| #5 | 1_company_policy.txt (chunk2) | 0.1437 | ⚠️ partial |

> Expected: 6_agent_instructions.txt (contains explicit escalation rules)
> Actual: Not in custom store at time of query (was stored in Native KB)
