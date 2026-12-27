// 
import Fastify from 'fastify';

import app from './app.js';
import { config } from './config.js';

/** Main server entry point. Creates Fastify instance with config, registers app, and starts listening on configured host/port. Exits on error. */
const server = Fastify({
    logger: config.NODE_ENV == "development",
    keepAliveTimeout: 5000,
    connectionTimeout: 5000,
    pluginTimeout: 15000,
});

server.register(app);

server.listen({ port: config.PORT, host: config.HOST }, (err, address) => {
    if (err) {
        console.error(err);
        process.exit(1);
    }
    console.log(`Server listening on ${config.HOST} : ${config.PORT}`);
});