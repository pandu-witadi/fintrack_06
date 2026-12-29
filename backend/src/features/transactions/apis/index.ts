import createTransactionRoutes from "./create.js";
import deleteTransactionRoutes from "./delete.js";
import getByIdTransactionRoutes from "./getById.js";
import listTransactionsRoutes from "./list.js";
import reorderTransactionsRoutes from "./reorder.js";
import updateTransactionRoutes from "./update.js";

/** Registers all transaction API routes (create, delete, get by id, list, reorder, update). Called by app.ts to add transaction endpoints. */
export default (fastify: any, options: any, done: any) => {
    createTransactionRoutes(fastify, options, done);
    deleteTransactionRoutes(fastify, options, done);
    getByIdTransactionRoutes(fastify, options, done);
    listTransactionsRoutes(fastify, options, done);
    reorderTransactionsRoutes(fastify, options, done);
    updateTransactionRoutes(fastify, options, done);
    done();
};