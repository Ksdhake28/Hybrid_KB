const fs = require('fs');
const path = require('path');
const FormData = require('form-data');
const axios = require('axios');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const BASE_URL = `http://localhost:${process.env.PORT || 4000}`;

async function testUpload(strategy, filename, fileContent, mimetype) {
    console.log(`\n--- Testing Strategy: ${strategy} ---`);
    const form = new FormData();

    // Create a dummy file if not provided
    if (!fs.existsSync(filename)) {
        fs.writeFileSync(filename, fileContent);
    }

    // IMPORTANT: Append config BEFORE file so backend processes it first
    if (strategy !== 'auto') {
        form.append('config', JSON.stringify({ storageStrategy: strategy }));
    }

    form.append('file', fs.createReadStream(filename));

    try {
        const response = await axios.post(`${BASE_URL}/ingest`, form, {
            headers: {
                ...form.getHeaders()
            }
        });

        const outcome = response.data.files[0].outcomes;
        console.log('Response:', JSON.stringify(response.data, null, 2));

        // Verification Logic
        let success = false;
        if (strategy === 'native' && outcome.native) success = true;
        else if (strategy === 'prompt' && outcome.promptInjected) success = true;
        else if (strategy === 'custom' && outcome.custom) success = true;
        else if (strategy === 'auto') success = true;

        if (success) {
            // Check for native error even if outcome exists
            if (outcome.native && outcome.native.error) {
                console.error('❌ Verification Failed: Native upload returned error:', outcome.native.error);
            } else {
                console.log('✅ Verification Passed');
            }
        }
        else console.error('❌ Verification Failed: Unexpected outcome or missing route');

    } catch (error) {
        console.error('❌ Upload Failed:', error.response ? error.response.data : error.message);
    } finally {
        // Cleanup
        if (fs.existsSync(filename)) fs.unlinkSync(filename);
    }
}

async function runTests() {
    console.log('Ensure backend is running on port 4000...');

    console.log('\n[1] Testing Native Strategy...');
    await testUpload('native', 'test_native.txt', 'This is a test for native KB.', 'text/plain');

    console.log('\n[2] Testing Prompt Strategy...');
    await testUpload('prompt', 'test_prompt.txt', 'This is a test for system prompt.', 'text/plain');

    console.log('\n[3] Testing Custom Strategy...');
    await testUpload('custom', 'test_custom.txt', 'This is a test for vector db.', 'text/plain');
}

runTests();
