# Vector Database Comparison for Hybrid KB

## Overview
Selecting the right vector database is critical for retrieval performance. Below is a comparison of leading options.

| Database   | Type       | Hosting     | Free Tier | Max Vectors (Free) | Latency (p99) |
|------------|------------|-------------|-----------|---------------------|---------------|
| Pinecone   | Managed    | Cloud       | Yes       | 100K                | ~50ms         |
| Qdrant     | Open Source| Self-hosted | Unlimited | Unlimited           | ~30ms         |
| Weaviate   | Open Source| Hybrid      | Yes       | 200K                | ~40ms         |
| PgVector   | Extension  | Self-hosted | Unlimited | Unlimited           | ~80ms         |
| ChromaDB   | Open Source| Self-hosted | Unlimited | Unlimited           | ~25ms         |
| Milvus     | Open Source| Hybrid      | Yes       | 500K                | ~35ms         |

## Key Observations

### Pinecone
Best for teams that want zero infrastructure overhead. The free tier is limited but sufficient for prototyping. Managed indexing means no tuning required.

### Qdrant
Excellent performance with full control. Written in Rust, it offers the best latency for self-hosted scenarios. Supports filtering and payload storage natively.

### PgVector
Ideal if you already run PostgreSQL. No additional infrastructure needed. Performance degrades with large datasets unless you use IVFFlat or HNSW indexes.

## Recommendation
For this spike, the in-memory bag-of-words approach is sufficient. For production, evaluate Qdrant (self-hosted) or Pinecone (managed) based on your infrastructure preferences.
