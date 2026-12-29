import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { reorderTransactions } from "../modules/reorder.js";

const reorderBodySchema = {
    type: "object",
    required: ["transactionIds"],
    additionalProperties: false,
    properties: {
        transactionIds: {
            type: "array",
            items: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
        },
    },
};

const projectResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        _id: { type: "string" },
        code: { type: "string" },
        title: { type: "string" },
        arrTransaction: { type: "array", items: { type: "string" } },
    },
};

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" },
    },
};

/** PATCH /api/projects/:id/transactions/order - Reorders transactions within a project. Validates all transactions belong to project. Returns 200 with updated project or 400/404 on error. */
const reorderTransactionsRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.patch<{ Params: { id: string }; Body: { transactionIds: string[] } }>(
        "/api/projects/:id/transactions/order",
        {
            schema: {
                params: {
                    type: "object",
                    required: ["id"],
                    properties: {
                        id: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
                    },
                },
                body: reorderBodySchema,
                response: {
                    200: projectResponseSchema,
                    400: errorResponseSchema,
                    404: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const project = await reorderTransactions(
                    request.params.id,
                    request.body.transactionIds,
                );
                if (!project) {
                    return reply.code(404).send({ error: "Project not found" });
                }
                return reply.code(200).send(project);
            } catch (error: any) {
                return reply.code(400).send({ error: error.message });
            }
        },
    );
    done();
};

export default reorderTransactionsRoutes;