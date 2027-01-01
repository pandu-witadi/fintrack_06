import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { updateTransaction, type UpdateTransactionInput } from "../modules/update.js";

const updateResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        updated: { type: "boolean" },
    },
};

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" },
    },
};

/** PATCH /api/transactions/:id - Updates a transaction by ID with partial data. Returns 200 with {updated: true} or 400 on error. */
const updateTransactionRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.patch<{ Params: { id: string }; Body: UpdateTransactionInput }>(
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
                body: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                        title: { type: "string" },
                        note: { type: "string" },
                        tags: { type: "array", items: { type: "string" } },
                        type: { type: "string", enum: ["income", "expense"] },
                        amount: { type: "number" },
                        amountPaid: { type: "number" },
                        done: { type: "boolean" },
                        exDate: { type: "string", format: "date-time" },
                        assignedTo: { type: ["string", "null"] },
                        bankEntryId: { type: ["string", "null"], pattern: "^[0-9a-fA-F]{24}$" },
                        arrActual: { type: "array", items: { type: "string", pattern: "^[0-9a-fA-F]{24}$" } },
                        updatedBy: { type: "string" },
                    },
                },
                response: {
                    200: updateResponseSchema,
                    400: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const transactionId = String(request.params.id);
                await updateTransaction(transactionId, request.body);
                return reply.code(200).send({ updated: true });
            } catch (error: any) {
                return reply.code(400).send({ error: error.message });
            }
        },
    );
    done();
};

export default updateTransactionRoutes;