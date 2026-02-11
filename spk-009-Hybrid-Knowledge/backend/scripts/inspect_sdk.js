const { ElevenLabsClient } = require('elevenlabs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const apiKey = process.env.ELEVENLABS_API_KEY;
const client = new ElevenLabsClient({ apiKey });

console.log('--- Inspecting Client Structure ---');
console.log('Keys on client:', Object.keys(client));

if (client.conversationalAi) {
    console.log('Keys on client.conversationalAi:', Object.keys(client.conversationalAi));
    if (client.conversationalAi.knowledgeBase) {
        console.log('Keys on client.conversationalAi.knowledgeBase:', Object.keys(client.conversationalAi.knowledgeBase));
    }
} else {
    console.log('client.conversationalAi is undefined?');
}

// Check for other potential top-level keys like 'knowledgeBase' directly
if (client.knowledgeBase) {
    console.log('Keys on client.knowledgeBase:', Object.keys(client.knowledgeBase));
}

// Try to find where 'documents' lives
function findKey(obj, keyToFind, path = 'client') {
    if (!obj || typeof obj !== 'object') return;
    if (Object.keys(obj).includes(keyToFind)) {
        console.log(`Found '${keyToFind}' at: ${path}.${keyToFind}`);
    }
    Object.keys(obj).forEach(key => {
        // avoid circular or huge deep dives
        if (['apiKey', 'headers', 'baseUrl'].includes(key)) return;
        findKey(obj[key], keyToFind, `${path}.${key}`);
    });
}
