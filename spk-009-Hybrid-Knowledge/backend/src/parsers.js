const path = require('path');
const pdf = require('pdf-parse');

function parseText(buffer) {
  return buffer.toString('utf-8');
}

function parseJSON(buffer) {
  try { return JSON.stringify(JSON.parse(buffer.toString('utf-8')), null, 2); }
  catch { return buffer.toString('utf-8'); }
}

function parseCSV(buffer) {
  return buffer.toString('utf-8');
}

async function parse({ filename, mimetype, buffer }, chunkConfig = {}) {
  const ext = path.extname(filename).toLowerCase();
  let text = '';

  if (mimetype === 'application/json' || ext === '.json') {
    text = parseJSON(buffer);
  } else if (mimetype === 'text/csv' || ext === '.csv') {
    text = parseCSV(buffer);
  } else if (mimetype === 'application/pdf' || ext === '.pdf') {
    try {
      const data = await pdf(buffer);
      text = data.text;
    } catch (e) {
      console.error('Failed to parse PDF', e);
      text = '';
    }
  } else {
    text = parseText(buffer);
  }

  const maxChunk = chunkConfig.chunkSize || 1200;
  const overlap = chunkConfig.chunkOverlap || 200;
  const chunks = chunkText(text, maxChunk, overlap);

  // Chunking metrics for evaluation
  const chunkingMetrics = {
    totalChars: text.length,
    totalChunks: chunks.length,
    avgChunkSize: chunks.length > 0 ? Math.round(text.length / chunks.length) : 0,
    minChunkSize: chunks.length > 0 ? Math.min(...chunks.map(c => c.content.length)) : 0,
    maxChunkSize: chunks.length > 0 ? Math.max(...chunks.map(c => c.content.length)) : 0,
    chunkSizeConfig: maxChunk,
    overlapConfig: overlap,
    estimatedTokens: Math.round(text.length / 4),  // rough: 1 token ≈ 4 chars
  };

  return { text, chunks, chunkingMetrics };
}

function chunkText(text, maxChunk = 1200, overlap = 200) {
  // Hybrid chunking: split by headings first, then fixed-size with overlap
  const byHeading = text.split(/\n(?=#+\s|\d+\.|[A-Z][A-Za-z\s]{3,}:)/);
  const segments = byHeading.length > 1 ? byHeading : [text];

  const chunks = [];
  for (const seg of segments) {
    if (seg.length <= maxChunk) {
      chunks.push(seg);
    } else {
      // Fixed-size chunking with overlap
      for (let i = 0; i < seg.length; i += (maxChunk - overlap)) {
        chunks.push(seg.slice(i, i + maxChunk));
        if (i + maxChunk >= seg.length) break;
      }
    }
  }
  return chunks.map((c, i) => ({ id: i, content: c }));
}

module.exports = { parse, chunkText };