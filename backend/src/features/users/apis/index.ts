import { FastifyInstance, FastifyPluginOptions } from "fastify";

import listUsersRoutes from "./list.js";
import getUserByIdRoutes from "./get.js";
import createUserRoutes from "./create.js";
import updateUserByIdRoutes from "./update.js";
import deleteUserByIdRoutes from "./delete.js";
import loginUserRoutes from "./login.js";
import depositRoutes from "./deposit.js";
import bankEntryRoutes from "./bank-entry.js";

/** Registers all user API routes (list, get, create, update, delete, login, deposit, bank-entry). Called by app.ts to add user endpoints. */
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
    fastify.register(depositRoutes);
    fastify.register(bankEntryRoutes);
    done();
};

export default apisRoutes;