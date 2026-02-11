// Simple in-memory vector store using bag-of-words cosine similarity.
// Adds optional persistence to disk via CUSTOM_STORE_PATH.

const fs = require('fs');
const config = require('../config');

let index = []; // { docId, filename, chunkId, vectorObj: Record<string, number>, content }

function tokenize(text) {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

function toVector(tokens) {
  const m = Object.create(null);
  for (const t of tokens) m[t] = (m[t] || 0) + 1;
  return m;
}

function cosineObj(a, b) {
  const terms = new Set([...Object.keys(a), ...Object.keys(b)]);
  let dot = 0, na = 0, nb = 0;
  for (const t of terms) {
    const va = a[t] || 0;
    const vb = b[t] || 0;
    dot += va * vb;
    na += va * va;
    nb += vb * vb;
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom ? dot / denom : 0;
}

async function storeDocument(doc) {
  for (const ch of doc.chunks) {
    const tokens = tokenize(ch.content);
    const vec = toVector(tokens);
    index.push({ docId: doc.id, filename: doc.filename, chunkId: ch.id, vectorObj: vec, content: ch.content });
  }
  await flushToDisk(config.CUSTOM_STORE_PATH);
  return { stored: doc.chunks.length };
}

async function query({ question, topK = 5 }) {
  const qv = toVector(tokenize(question));
  const scored = index.map((row) => ({ row, score: cosineObj(qv, row.vectorObj) }));
  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, topK).map((s) => ({ filename: s.row.filename, content: s.row.content, score: s.score }));
  return { results: top };
}

async function loadFromDisk(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(raw);
    if (Array.isArray(data)) index = data;
  } catch {}
}

async function flushToDisk(filePath) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(index, null, 2));
  } catch {}
}

module.exports = { storeDocument, query, loadFromDisk, flushToDisk };