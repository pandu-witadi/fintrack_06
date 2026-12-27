import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { deleteActual, type DeleteActualInput } from "../modules/delete.js";

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" },
    },
};

const deleteResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        deleted: { type: "boolean" },
    },
};

/** DELETE /api/actuals/:id - Deletes an actual entry by ID. Removes actual ID from budget.arrActual and project.arrActual. Returns 200 with {deleted: true} or 400 on error. */
const deleteActualRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.delete<{ Params: { id: string } }>(
        "/api/actuals/:id",
        {
            schema: {
                params: {
                    type: "object",
                    required: ["id"],
                    properties: {
                        id: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
                    },
                },
                response: {
                    200: deleteResponseSchema,
                    400: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const actualId = String(request.params.id);
                await deleteActual({ actualId });
                return reply.code(200).send({ deleted: true });
            } catch (error) {
                return reply.code(400).send({ error: (error as Error).message });
            }
        },
    );
    done();
};

export default deleteActualRoutes;