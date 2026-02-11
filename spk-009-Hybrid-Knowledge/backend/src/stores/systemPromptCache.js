const MAX_CHARS = process.env.PROMPT_CHAR_LIMIT ? Number(process.env.PROMPT_CHAR_LIMIT) : 60000;

const cache = [];
let totalChars = 0;

function addDocument(doc) {
  // doc: { id, filename, meta, content }
  const entry = {
    id: doc.id,
    filename: doc.filename,
    content: doc.content,
    addedAt: new Date().toISOString(),
  };
  cache.push(entry);
  totalChars += entry.content.length;
  // Evict oldest until within budget
  while (totalChars > MAX_CHARS && cache.length > 0) {
    const evicted = cache.shift();
    totalChars -= evicted.content.length;
  }
}

function getPrompt() {
  return cache.map((c) => `\n# Constraint from ${c.filename}\n${c.content}`).join('\n');
}

function stats() {
  return { entries: cache.length, totalChars, maxChars: MAX_CHARS };
}

module.exports = { addDocument, getPrompt, stats };