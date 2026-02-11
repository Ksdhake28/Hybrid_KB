const path = require('path');
const fs = require('fs');

function composeAnswer({ promptConstraints, contexts, question }) {
  const header = '## System Constraints (God Mode):\n' + (promptConstraints || '(none loaded)');
  const refs = (contexts || []).map((c, i) => `\n### [${i + 1}] ${c.filename || 'chunk'} (score: ${c.score !== undefined ? c.score.toFixed(4) : 'N/A'})\n${c.content}`).join('');
  const body = `\n\n---\n**Question:** ${question}\n**Retrieved ${contexts.length} context(s).**\n*Note: This is retrieved context only. Connect an LLM to synthesize a final answer.*`;
  return `${header}\n\n## Retrieved Contexts:${refs}${body}`;
}

function registerQueryRoutes(app, { systemPromptCache, nativeKB, customStore }) {
  app.get('/query', async function (req, reply) {
    const mode = (req.query.mode || 'hybrid').toLowerCase();
    const question = String(req.query.question || '').trim();
    if (!question) return reply.code(400).send({ error: 'Missing question' });

    let contexts = [];
    if (mode === 'native') {
      const res = await nativeKB.query({ question, topK: 5 });
      contexts = res.results || [];
    } else if (mode === 'custom') {
      const res = await customStore.query({ question, topK: 5 });
      contexts = res.results || [];
    } else {
      // hybrid: combine prompt constraints with custom store
      const promptConstraints = systemPromptCache.getPrompt();
      const res = await customStore.query({ question, topK: 5 });
      const answer = composeAnswer({ promptConstraints, contexts: res.results || [], question });

      // log transcript
      const transcriptsPath = path.resolve(__dirname, '../../../logs/transcripts-hybrid.md');
      const entry = `\n\n## Q: ${question}\n${answer}\n`;
      try { fs.appendFileSync(transcriptsPath, entry); } catch { }

      return reply.send({ mode: 'hybrid', answer, contexts: res.results || [], constraintsChars: promptConstraints.length });
    }

    // non-hybrid modes answer
    const answer = composeAnswer({ promptConstraints: '(none for this mode)', contexts, question });
    reply.send({ mode, answer, contexts });
  });
}

module.exports = { registerQueryRoutes };