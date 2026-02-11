const { decideRoute } = require('../heuristics');
const { parse } = require('../parsers');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

function registerIngestRoutes(app, { systemPromptCache, nativeKB, customStore }) {
  app.post('/ingest', async function (req, reply) {
    const outcomesList = [];
    let processed = 0;

    // Default to global runtime config
    const globalConfig = require('../config').runtimeConfig;
    let requestConfig = { ...globalConfig };

    for await (const part of req.parts()) {
      if (part.type === 'field' && part.fieldname === 'config') {
        try {
          const override = JSON.parse(part.value);
          requestConfig = { ...requestConfig, ...override };
        } catch (e) {
          console.warn('Failed to parse config override', e);
        }
        continue;
      }

      if (!part.file) continue; // skip other non-file fields

      const bufs = [];
      for await (const c of part.file) bufs.push(c);
      const buffer = Buffer.concat(bufs);
      const meta = { filename: part.filename, mimetype: part.mimetype, size: buffer.length };

      // Pass chunk config from requestConfig
      const { text, chunks: parsedChunks, chunkingMetrics } = await parse(
        { filename: meta.filename, mimetype: meta.mimetype, buffer },
        { chunkSize: requestConfig.chunkSize, chunkOverlap: requestConfig.chunkOverlap }
      );

      // Pass the requestConfig to decideRoute
      const route = decideRoute(meta, text, requestConfig);

      const id = uuidv4();

      const doc = { id, filename: meta.filename, text, chunks: parsedChunks, metadata: { size: meta.size, mimetype: meta.mimetype } };
      const outcomes = {};

      if (route.injectToPrompt) {
        systemPromptCache.addDocument({ id, filename: meta.filename, content: text });
        outcomes.promptInjected = true;
        outcomes.promptCacheStats = systemPromptCache.stats();
      }
      if (route.storeNative) {
        outcomes.native = await nativeKB.storeDocument(doc);
      }
      if (route.storeCustom) {
        outcomes.custom = await customStore.storeDocument(doc);
      }

      // Log metrics
      const metricsPath = path.resolve(__dirname, '../../../logs/metrics.json');
      let metrics = [];
      try { metrics = JSON.parse(fs.readFileSync(metricsPath, 'utf-8')); } catch { }
      metrics.push({
        ts: new Date().toISOString(),
        filename: meta.filename,
        size: meta.size,
        mimetype: meta.mimetype,
        chunkingMetrics,
        heuristic: route,
        outcomes,
      });
      try { fs.writeFileSync(metricsPath, JSON.stringify(metrics, null, 2)); } catch { }

      outcomesList.push({ filename: meta.filename, route, chunkingMetrics, outcomes });
      processed += 1;
    }

    if (processed === 0) {
      return reply.code(400).send({ error: 'No files found in multipart form. Use -F "file=@/path/to/file".' });
    }

    reply.send({ ok: true, files: outcomesList });
  });
}

module.exports = { registerIngestRoutes };