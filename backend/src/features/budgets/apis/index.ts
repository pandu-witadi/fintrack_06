import createBudgetRoutes from "./create.js";
import deleteBudgetsRoutes from "./delete.js";
import updateBudgetRoutes from "./update.js";

/** Registers all budget API routes (create, delete, update). Called by app.ts to add budget endpoints. */
export default (fastify: any, options: any, done: any) => {
    createBudgetRoutes(fastify, options, done);
    deleteBudgetsRoutes(fastify, options, done);
    updateBudgetRoutes(fastify, options, done);
};