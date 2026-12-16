import { FastifyInstance, FastifyPluginOptions } from "fastify";

import listProjectsRoutes from "./list.js";
import getProjectByIdRoutes from "./get.js";
import getProjectInfoByIdRoutes from "./get-info.js";
import createProjectRoutes from "./create.js";
import updateProjectByIdRoutes from "./update.js";
import deleteProjectByIdRoutes from "./delete.js";

const apisRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.register(listProjectsRoutes);
    fastify.register(getProjectByIdRoutes);
    fastify.register(getProjectInfoByIdRoutes);
    fastify.register(createProjectRoutes);
    fastify.register(updateProjectByIdRoutes);
    fastify.register(deleteProjectByIdRoutes);
    done();
};

export default apisRoutes;