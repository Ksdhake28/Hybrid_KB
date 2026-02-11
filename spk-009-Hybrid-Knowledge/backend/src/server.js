const path = require('path');
const fs = require('fs');
// Load environment variables from backend/.env if present
try { require('dotenv').config({ path: path.resolve(__dirname, '../.env') }); } catch { }
const fastify = require('fastify')({ logger: true });
const multipart = require('@fastify/multipart');
const cors = require('@fastify/cors');

const { registerIngestRoutes } = require('./routes/ingest');
const { registerQueryRoutes } = require('./routes/query');
const { registerUiRoutes } = require('./routes/ui');
const { registerConfigRoutes } = require('./routes/config');
const { registerBenchmarkRoutes } = require('./routes/benchmark');
const { registerReportRoutes } = require('./routes/report');
const systemPromptCache = require('./stores/systemPromptCache');
const nativeKB = require('./stores/nativeKBAdapter');
const customStore = require('./stores/customVectorStore');
const config = require('./config');

async function build() {
  await fastify.register(cors, { origin: true });
  await fastify.register(multipart, {
    limits: {
      fileSize: 50 * 1024 * 1024, // 50MB
    }
  });

  // Ensure logs folder exists for metrics
  try { fs.mkdirSync(config.LOGS_DIR, { recursive: true }); } catch (e) { }
  // Ensure data dir exists for custom store
  try { fs.mkdirSync(path.dirname(config.CUSTOM_STORE_PATH), { recursive: true }); } catch (e) { }

  // Initialize custom store from disk if available
  if (typeof customStore.loadFromDisk === 'function') {
    await customStore.loadFromDisk(config.CUSTOM_STORE_PATH);
  }

  registerIngestRoutes(fastify, { systemPromptCache, nativeKB, customStore });
  registerQueryRoutes(fastify, { systemPromptCache, nativeKB, customStore });
  registerUiRoutes(fastify);
  registerConfigRoutes(fastify);
  registerBenchmarkRoutes(fastify, { systemPromptCache, nativeKB, customStore });
  registerReportRoutes(fastify);

  fastify.get('/health', async () => ({ status: 'ok', promptCacheStats: systemPromptCache.stats() }));
  fastify.get('/kb/health', async () => {
    if (typeof nativeKB.healthCheck === 'function') {
      return await nativeKB.healthCheck();
    }
    return { ok: false, reason: 'healthCheck not implemented' };
  });

  return fastify;
}

build()
  .then((app) => app.listen({ port: config.PORT, host: '0.0.0.0' }))
  .catch((err) => {
    fastify.log.error(err);
    process.exit(1);
  });