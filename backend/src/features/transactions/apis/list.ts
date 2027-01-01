import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { listTransactions, type ListTransactionsQuery } from "../modules/list.js";

const listResponseSchema = {
    type: "array",
    items: {
        type: "object",
        additionalProperties: false,
        properties: {
            _id: { type: "string" },
            title: { type: "string" },
            tags: { type: "array", items: { type: "string" } },
            type: { type: "string", enum: ["income", "expense"] },
            amount: { type: "number" },
            amountPaid: { type: "number" },
            exDate: { type: "string", format: "date-time" },
            assignedTo: { type: ["string", "null"] },
            assignedToUser: {
                type: ["object", "null"],
                properties: {
                    username: { type: "string" },
                    fullname: { type: "string", nullable: true },
                    bankInfo: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                _id: { type: "string" },
                                bank: { type: "string" },
                                accountNo: { type: "string" },
                                name: { type: "string" },
                            },
                        },
                    },
                },
            },
            bankEntryId: { type: ["string", "null"] },
            position: { type: "number" },
            done: { type: "boolean" },
            active: { type: "boolean" },
            note: { type: "string" },
            project: { type: "string" },
            cluster: { type: ["string", "null"] },
            projectTitle: { type: "string" },
            createdAt: { type: "string", format: "date-time" },
        },
    },
};

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" },
    },
};

/** GET /api/transactions - Lists transactions by project with optional search and type filter. Returns 200 with array of transactions or 400 on error. */
const listTransactionsRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.get<{ Querystring: ListTransactionsQuery }>(
        "/api/transactions",
        {
            schema: {
                querystring: {
                    type: "object",
                    required: [],
                    properties: {
                        project: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
                        search: { type: "string" },
                        type: { type: "string", enum: ["income", "expense"] },
                        assignedTo: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
                    },
                },
                response: {
                    200: listResponseSchema,
                    400: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const transactions = await listTransactions(request.query);
                return reply.code(200).send(transactions);
            } catch (error: any) {
                return reply.code(400).send({ error: error.message });
            }
        },
    );
    done();
};

export default listTransactionsRoutes;