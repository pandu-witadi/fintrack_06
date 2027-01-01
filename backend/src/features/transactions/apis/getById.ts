import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";
import { getTransactionById } from "../modules/getById.js";

const getByIdResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        _id: { type: "string" },
        title: { type: "string" },
        note: { type: "string" },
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
        project: { type: "string" },
        cluster: { type: ["string", "null"] },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
    },
};

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" },
    },
};

/** GET /api/transactions/:id - Gets a single transaction by ID. Returns 200 with transaction or 400/404 on error. */
const getTransactionByIdRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.get<{
        Params: { id: string }
    }>(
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
                    200: getByIdResponseSchema,
                    400: errorResponseSchema,
                    404: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const transaction = await getTransactionById(request.params.id);
                if (!transaction) {
                    return reply.code(404).send({ error: "Transaction not found" });
                }
                return reply.code(200).send(transaction);
            } catch (error: any) {
                return reply.code(400).send({ error: error.message });
            }
        },
    );
    done();
};

export default getTransactionByIdRoutes;