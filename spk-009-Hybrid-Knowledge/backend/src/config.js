const path = require('path');

function env(name, def) {
  const v = process.env[name];
  return v === undefined || v === '' ? def : v;
}

const PORT = Number(env('PORT', 4000));
const PROMPT_CHAR_LIMIT = Number(env('PROMPT_CHAR_LIMIT', 60000));
const ELEVENLABS_API_KEY = env('ELEVENLABS_API_KEY', '');
const ELEVENLABS_KB_ID = env('ELEVENLABS_KB_ID', '');
const CUSTOM_STORE_PATH = env('CUSTOM_STORE_PATH', path.resolve(__dirname, '../../data/custom_store.json'));
const LOGS_DIR = env('LOGS_DIR', path.resolve(__dirname, '../../logs'));

const runtimeConfig = {
  storageStrategy: 'hybrid',       // 'hybrid' | 'native' | 'custom' | 'prompt'
  vectorDb: 'in-memory',           // Only free option: in-memory bag-of-words
  promptThreshold: 8000,           // Tokens; files under this → candidates for prompt injection
  chunkSize: 1200,                 // Characters per chunk
  chunkOverlap: 200,               // Overlap between chunks
  testScenario: ''
};

module.exports = {
  PORT,
  PROMPT_CHAR_LIMIT,
  ELEVENLABS_API_KEY,
  ELEVENLABS_KB_ID,
  CUSTOM_STORE_PATH,
  LOGS_DIR,
  runtimeConfig
};