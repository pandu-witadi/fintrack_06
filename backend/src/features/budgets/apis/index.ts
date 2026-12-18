import createBudgetRoutes from "./create.js";

export default (fastify: any, options: any, done: any) => {
    createBudgetRoutes(fastify, options, done);
};