import createBudgetRoutes from "./create.js";
import deleteBudgetsRoutes from "./delete.js";

export default (fastify: any, options: any, done: any) => {
    createBudgetRoutes(fastify, options, done);
    deleteBudgetsRoutes(fastify, options, done);
};