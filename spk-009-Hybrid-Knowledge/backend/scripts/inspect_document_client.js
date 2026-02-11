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
        console.log('Attempting to create a document from text...');

        // Structure found in index.d.ts/Client.js:
        // client.conversationalAi.knowledgeBase.document (singular getter)
        // Let's check what methods are on `document`

        // The user snippet used 'documents.createFromText'.
        // The auto-generated SDK usually has methods like 'create' or specific ones.

        // Trying: client.conversationalAi.knowledgeBase.document.create({ ... }) ?
        // Or if it's splitting by type, maybe not.

        // Let's assume the user snippet was close but singular 'document'.
        // However, I will try to inspect the methods of `document` first if I can, but let's try a call.

        // Based on SDK patterns, it might be:
        // client.conversationalAi.knowledgeBase.document.create({ text: "..." }) 

        // Let's try to list methods or just try one that looks like 'create'.
        // Client.js for Document resource will tell us. 
        // I'll read it in the next step if this fails, but let's try to be smart.

        // If I look at the previous `Client.js` view for KnowledgeBase, it imports `../resources/document/client/Client`.

        // I will try to inspect it first because guessing is slow.
        console.log('Inspecting client.conversationalAi.knowledgeBase.document...');
        const docClient = client.conversationalAi.knowledgeBase.document;
        // console.log(docClient); // might be empty if methods are on prototype
        console.log('Proto keys:', Object.getOwnPropertyNames(Object.getPrototypeOf(docClient)));

    } catch (e) {
        console.log("Inspection failed:", e.message);
    }
}

testUpload();
