import { FastifyInstance, FastifyPluginOptions } from "fastify";

import { loginUser, type LoginInput } from "../modules/login.js";

/** POST /api/users/login - Authenticates user credentials. Validates email/password, updates lastAccess, returns JWT token and user object. Returns 401 for invalid credentials. */
const loginUserRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.post<{ Body: LoginInput }>(
        "/api/users/login",
        {
            schema: {
                body: {
                    type: "object",
                    required: ["email", "password"],
                    additionalProperties: false,
                    properties: {
                        email: { type: "string", format: "email", minLength: 1 },
                        password: { type: "string", minLength: 1 },
                    },
                },
                response: {
                    200: {
                        type: "object",
                        additionalProperties: false,
                        properties: {
                            token: { type: "string" },
                            user: {
                                type: "object",
                                additionalProperties: false,
                                properties: {
                                    _id: { type: "string" },
                                    username: { type: "string" },
                                    role: { type: "string" },
                                },
                            },
                        },
                    },
                    401: {
                        type: "object",
                        additionalProperties: false,
                        properties: {
                            error: { type: "string" },
                        },
                    },
                },
            },
        },
        async (request, reply) => {
            const result = await loginUser(request.body);
            if (!result) {
                return reply.code(401).send({ error: "Invalid email or password" });
            }
            return reply.code(200).send(result);
        },
    );
    done();
};

export default loginUserRoutes;