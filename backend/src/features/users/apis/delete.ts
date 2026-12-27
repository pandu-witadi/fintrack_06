import { FastifyInstance, FastifyPluginOptions } from "fastify";

import { deleteUserById } from "../modules/delete.js";

interface IdParams {
    id: string;
}

const idParamsSchema = {
    type: "object",
    required: ["id"],
    additionalProperties: false,
    properties: {
        id: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
    },
};

const deleteResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        deleted: { type: "boolean", enum: [true] },
        id: { type: "string" },
    },
};

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" },
    },
};

/** DELETE /api/users/:id - Deletes a user by ID. Returns 200 with deleted status and user ID or 404 if not found. */
const deleteUserByIdRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.delete<{ Params: IdParams }>(
        "/api/users/:id",
        {
            schema: {
                params: idParamsSchema,
                response: {
                    200: deleteResponseSchema,
                    404: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            const user = await deleteUserById(request.params.id);
            if (!user) {
                return reply.code(404).send({ error: "User not found" });
            }
            return reply
                .code(200)
                .send({ deleted: true, id: request.params.id });
        },
    );
    done();
};

export default deleteUserByIdRoutes;