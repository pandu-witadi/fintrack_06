// 
import {
    FastifyError,
    FastifyInstance,
    FastifyPluginOptions,
} from 'fastify';
import fastifyCors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import mongoose from 'mongoose';

import { config } from './config.js';
import healthRoute from './features/health/routes.js';
import usersRoutes from './features/users/apis/index.js';
import projectsRoutes from './features/projects/apis/index.js';
import clustersRoutes from './features/clusters/apis/index.js';
import budgetsRoutes from './features/budgets/apis/index.js';
import actualsRoutes from './features/actuals/apis/index.js';
import transactionsRoutes from './features/transactions/apis/index.js';

/** Connects to MongoDB with 10-second timeout. Called on app initialization. */
const connectDatabase = async (): Promise<void> => {
    await mongoose.connect(config.MONGODB_URI, {
        serverSelectionTimeoutMS: 10000,
    });
};


/** Main Fastify app setup. Registers CORS, all API routes, static file serving for uploads and client dist. Configures 404 handler for client-side routing. */
const app = async (fastify: FastifyInstance, _options: FastifyPluginOptions) => {
    await connectDatabase();

    // register CORS
    await fastify.register(fastifyCors, {
        origin: true,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    });

    // register API
    await fastify.register(healthRoute);
    await fastify.register(usersRoutes);
    await fastify.register(projectsRoutes);
    await fastify.register(clustersRoutes);
    await fastify.register(budgetsRoutes);
    await fastify.register(actualsRoutes);
    await fastify.register(transactionsRoutes);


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
        return reply.sendFile('index.html');
    });

};

export default app;