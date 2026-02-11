const config = require('../config');

function registerConfigRoutes(app) {
    app.post('/config', async function (req, reply) {
        const newConfig = req.body;

        // Validate and update fields
        if (newConfig) {
            Object.assign(config.runtimeConfig, newConfig);
        }

        return reply.send({ ok: true, config: config.runtimeConfig });
    });

    app.get('/config', async function (req, reply) {
        return reply.send(config.runtimeConfig);
    });
}

module.exports = { registerConfigRoutes };
