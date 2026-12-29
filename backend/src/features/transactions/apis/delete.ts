import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { deleteTransaction } from "../modules/delete.js";

const deleteResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        deleted: { type: "boolean" },
    },
};

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" },
    },
};

/** DELETE /api/transactions/:id - Deletes a transaction by ID. Removes transaction from project.arrTransaction. Returns 200 with {deleted: true} or 400 on error. */
const deleteTransactionRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.delete<{ Params: { id: string } }>(
        "/api/transactions/:id",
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
                const transactionId = String(request.params.id);
                await deleteTransaction(transactionId);
                return reply.code(200).send({ deleted: true });
            } catch (error: any) {
                return reply.code(400).send({ error: error.message });
            }
        },
    );
    done();
};

export default deleteTransactionRoutes;