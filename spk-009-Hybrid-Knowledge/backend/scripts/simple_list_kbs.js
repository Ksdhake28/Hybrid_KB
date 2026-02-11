const https = require('https');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const apiKey = process.env.ELEVENLABS_API_KEY;

console.log('--- ElevenLabs KB Connection Test ---');
console.log(`API Key present: ${!!apiKey}`);
if (apiKey) console.log(`API Key (first 4 chars): ${apiKey.substring(0, 4)}...`);

if (!apiKey) {
    console.error('❌ Error: ELEVENLABS_API_KEY is missing in backend/.env');
    process.exit(1);
}

const options = {
    hostname: 'api.elevenlabs.io',
    path: '/v1/convai/knowledge-base',
    method: 'GET',
    headers: {
        'xi-api-key': apiKey
    }
};

console.log(`Sending request to: https://${options.hostname}${options.path}`);

const req = https.request(options, (res) => {
    let data = '';

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        console.log(`Response Status: ${res.statusCode} ${res.statusMessage}`);

        try {
            const responseBody = JSON.parse(data);

            if (res.statusCode === 200) {
                const kbs = responseBody.knowledge_bases || responseBody; // Handle both wrapper or array
                console.log('✅ Connection Successful!');
                console.log(`Found ${kbs.length} Knowledge Bases:`);

                if (Array.isArray(kbs)) {
                    kbs.forEach((kb, index) => {
                        console.log(`\n[${index + 1}] ID: ${kb.id}`);
                        console.log(`    Name: ${kb.name}`);
                        console.log(`    Type: ${kb.type}`);
                    });
                } else {
                    console.log('Response format unexpected:', data);
                }
            } else {
                console.error('❌ Request Failed.');
                console.error('Error Details:', JSON.stringify(responseBody, null, 2));

                if (res.statusCode === 401) {
                    console.error('\n--> SUGGESTION: This is a permission issue. Please ensure your API Key has "Conversational AI" permissions.');
                }
            }
        } catch (e) {
            console.error('❌ Failed to parse response:', e.message);
            console.log('Raw Response:', data);
        }
    });
});

req.on('error', (e) => {
    console.error(`❌ Network Error: ${e.message}`);
});

req.end();
