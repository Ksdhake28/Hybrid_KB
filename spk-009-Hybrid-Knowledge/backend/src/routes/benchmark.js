function registerBenchmarkRoutes(app, { systemPromptCache, nativeKB, customStore }) {
    app.post('/benchmark/:strategy', async function (req, reply) {
        const { strategy } = req.params;

        // Use a test question for benchmarking retrieval
        const testQuestion = req.body.question || 'What are the key concepts discussed in the uploaded documents?';

        const result = { strategy, testQuestion };

        if (strategy === 'native') {
            const start = Date.now();
            const health = await nativeKB.healthCheck();
            result.latency = Date.now() - start;
            result.connected = health.ok;
            result.mode = health.mode || 'unknown';
            result.note = 'Native KB retrieval is handled by ElevenLabs Agent at runtime. Latency shown is health-check round-trip.';
        } else if (strategy === 'custom') {
            const start = Date.now();
            const queryResult = await customStore.query({ question: testQuestion, topK: 5 });
            result.latency = Date.now() - start;
            result.resultsCount = queryResult.results.length;
            result.topScore = queryResult.results.length > 0 ? queryResult.results[0].score.toFixed(4) : 0;
            result.note = 'Custom store uses in-memory bag-of-words cosine similarity.';
        } else {
            // hybrid: prompt cache + custom store
            const start = Date.now();
            const promptSize = systemPromptCache.getPrompt().length;
            const queryResult = await customStore.query({ question: testQuestion, topK: 5 });
            result.latency = Date.now() - start;
            result.promptCacheChars = promptSize;
            result.customResultsCount = queryResult.results.length;
            result.note = 'Hybrid combines system prompt injection with custom vector retrieval.';
        }

        return reply.send(result);
    });
}

module.exports = { registerBenchmarkRoutes };
