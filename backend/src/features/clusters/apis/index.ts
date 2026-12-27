import { FastifyInstance, FastifyPluginOptions } from "fastify";

import listClustersRoutes from "./list.js";
import createClusterRoutes from "./create.js";
import updateClusterByIdRoutes from "./update.js";
import deleteClusterByIdRoutes from "./delete.js";
import reorderClustersRoutes from "./reorder.js";
import getBudgetDataRoutes from "./get-budget.js";
import getClusterByIdRoutes from "./get-by-id.js";

/** Registers all cluster API routes (list, create, update, delete, reorder, get-budget, get-by-id). Called by app.ts to add cluster endpoints. */
const apisRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.register(listClustersRoutes);
    fastify.register(createClusterRoutes);
    fastify.register(updateClusterByIdRoutes);
    fastify.register(deleteClusterByIdRoutes);
    fastify.register(reorderClustersRoutes);
    fastify.register(getBudgetDataRoutes);
    fastify.register(getClusterByIdRoutes);
    done();
};

export default apisRoutes;