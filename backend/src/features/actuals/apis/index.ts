import createActualRoutes from "./create.js";
import createBatchActualRoutes from "./create-multiple.js";
import registerActualRoutes from "./register.js";
import deleteActualRoutes from "./delete.js";
import listActualsRoutes from "./list.js";
import updateActualRoutes from "./update.js";
import listActualsByTransactionRoutes from "./list-by-transaction.js";

/** Registers all actual API routes (create, create-batch, register, delete, list, update, list-by-transaction). Called by app.ts to add actual endpoints. */
export default (fastify: any, options: any, done: any) => {
    createActualRoutes(fastify, options, done);
    createBatchActualRoutes(fastify, options, done);
    registerActualRoutes(fastify, options, done);
    deleteActualRoutes(fastify, options, done);
    listActualsRoutes(fastify, options, done);
    updateActualRoutes(fastify, options, done);
    listActualsByTransactionRoutes(fastify, options, done);
    done();
};