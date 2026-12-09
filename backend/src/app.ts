// 
import {
    FastifyError,
    FastifyInstance,
    FastifyPluginOptions,
} from 'fastify';
import fastifyStatic from '@fastify/static';

import { config } from './config.js';
import healthRoute from './features/health/routes.js';


const app = async (fastify: FastifyInstance, _options: FastifyPluginOptions) => {
    // register API
    await fastify.register(healthRoute);


    // serve client : frontend
    if (config.SERVE_CLIENT) {

        console.log('... UPLOAD_DIR path: ' + config.UPLOAD_DIR);
        // Register upload route FIRST, before client dist
        await fastify.register(fastifyStatic, {
            root: config.UPLOAD_DIR,
            prefix: '/upload',
            immutable: false,
            maxAge: '3600',
            acceptRanges: true,
            decorateReply: false,
        });
    

        console.log('... CLIENT_DIST path: ' + config.CLIENT_DIST);
        // Register client frontend
        await fastify.register(fastifyStatic, {
            root: config.CLIENT_DIST,
            prefix: '/',
            immutable: true,
            index: 'index.html',
            wildcard: true,
            acceptRanges: true,
        });
    }


    fastify.setNotFoundHandler((request, reply) => {
        if (!config.SERVE_CLIENT || request.method !== 'GET' || request.url.startsWith('/api') || request.url.startsWith('/upload')) {
            return reply.code(404).send({ error: 'Not Found' });
        }
        return reply.code(404).send({ error: 'Not Found' });
    });

};

export default app;