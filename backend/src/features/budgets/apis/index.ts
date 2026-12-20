import createBudgetRoutes from "./create.js";
import deleteBudgetsRoutes from "./delete.js";
import updateBudgetRoutes from "./update.js";

export default (fastify: any, options: any, done: any) => {
    createBudgetRoutes(fastify, options, done);
    deleteBudgetsRoutes(fastify, options, done);
    updateBudgetRoutes(fastify, options, done);
};