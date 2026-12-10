import { FastifyInstance, FastifyPluginOptions } from "fastify";

import listUsersRoutes from "./list.js";
import getUserByIdRoutes from "./get.js";
import createUserRoutes from "./create.js";
import updateUserByIdRoutes from "./update.js";
import deleteUserByIdRoutes from "./delete.js";
import loginUserRoutes from "./login.js";

const apisRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.register(listUsersRoutes);
    fastify.register(getUserByIdRoutes);
    fastify.register(createUserRoutes);
    fastify.register(updateUserByIdRoutes);
    fastify.register(deleteUserByIdRoutes);
    fastify.register(loginUserRoutes);
    done();
};

export default apisRoutes;
