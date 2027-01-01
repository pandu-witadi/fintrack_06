import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { createTransaction, type CreateTransactionInput } from "../modules/create.js";

const transactionResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        _id: { type: "string" },
        title: { type: "string" },
        type: { type: "string", enum: ["income", "expense"] },
        amount: { type: "number" },
        createdAt: { type: "string", format: "date-time" },
    },
};

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" },
    },
};

/** POST /api/transactions - Creates a new transaction. Returns 201 with transaction ID or 400 on error. */
const createTransactionRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.post<{ Body: CreateTransactionInput }>(
        "/api/transactions",
        {
            schema: {
                body: {
                    type: "object",
                    required: ["title", "type", "amount", "project", "updatedBy"],
                    additionalProperties: true,
                    properties: {
                        title: { type: "string" },
                        note: { type: "string" },
                        tags: { type: "array", items: { type: "string" }, default: [] },
                        type: { type: "string", enum: ["income", "expense"] },
                        amount: { type: "number" },
                        amountPaid: { type: "number", default: 0 },
                        project: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
                        cluster: { type: ["string", "null"], pattern: "^[0-9a-fA-F]{24}$" },
                        assignedTo: { type: ["string", "null"] },
                        bankEntryId: { type: ["string", "null"], pattern: "^[0-9a-fA-F]{24}$" },
                        exDate: { type: "string", format: "date-time" },
                        updatedBy: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
                    },
                },
                response: {
                    201: transactionResponseSchema,
                    400: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const result = await createTransaction(request.body);
                return reply.code(201).send(result);
            } catch (error: any) {
                return reply.code(400).send({ error: error.message });
            }
        },
    );
    done();
};

export default createTransactionRoutes;