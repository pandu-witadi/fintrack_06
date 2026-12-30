import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { listActualsByTransaction, type ListActualsByTransactionQuery } from "../modules/list-by-transaction.js";

const listResponseSchema = {
    type: "array",
    items: {
        type: "object",
        additionalProperties: false,
        properties: {
            _id: { type: "string" },
            title: { type: "string" },
            amount: { type: "number" },
            project: {
                type: "object",
                properties: {
                    id: { type: "string" },
                    title: { type: "string" }
                }
            },
            budget: { type: "string" },
            budgetTitle: { type: "string" },
            type: { type: "string", enum: ["income", "expense"] },
            exDate: { type: "string", format: "date-time" }
        }
    }
};

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" }
    }
};

/** GET /api/actuals/transaction/:transactionId - Lists actuals by transaction ID. Returns 200 with array of actuals or 400 on error. */
const listActualsByTransactionRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.get<{
        Querystring: ListActualsByTransactionQuery;
        Params: { transactionId: string };
    }>(
        "/api/actuals/transaction/:transactionId",
        {
            schema: {
                params: {
                    type: "object",
                    required: ["transactionId"],
                    properties: {
                        transactionId: { type: "string", pattern: "^[0-9a-fA-F]{24}$" }
                    }
                },
                querystring: {
                    type: "object",
                    required: [],
                    properties: {}
                },
                response: {
                    200: listResponseSchema,
                    400: errorResponseSchema
                }
            }
        },
        async (request, reply) => {
            try {
                const actuals = await listActualsByTransaction({ transaction: request.params.transactionId });
                return reply.code(200).send(actuals);
            } catch (error: any) {
                return reply.code(400).send({ error: error.message });
            }
        }
    );
    done();
};

export default listActualsByTransactionRoutes;