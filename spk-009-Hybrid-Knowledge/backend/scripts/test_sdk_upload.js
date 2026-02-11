const { ElevenLabsClient } = require('elevenlabs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const apiKey = process.env.ELEVENLABS_API_KEY;

if (!apiKey) {
    console.error('❌ Error: ELEVENLABS_API_KEY not found in backend/.env');
    process.exit(1);
}

const client = new ElevenLabsClient({ apiKey });

async function testUpload() {
    console.log('--- ElevenLabs SDK Upload Test ---');
    try {
        console.log('Attempting to create a document using createKnowledgeBaseTextDocument...');

        const response = await client.conversationalAi.createKnowledgeBaseTextDocument({
            name: "Hybrid KB Test Document",
            text: "This is a test document uploaded using the official SDK v1.59.0 from the Hybrid Knowledge verification script."
        });

        console.log('✅ Document created successfully!');
        console.log('Document ID:', response.id);

    } catch (error) {
        console.error('❌ SDK Upload failed.');
        if (error.statusCode === 401) {
            console.error('Error: Unauthorized. Permission missing ("convai_read" or "convai_write").');
        } else {
            console.error('Error Details:', JSON.stringify(error, null, 2));
        }
    }
}

testUpload();
