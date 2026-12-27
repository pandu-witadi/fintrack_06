import { FastifyInstance, FastifyPluginOptions } from "fastify";
import { updateBudget } from "../modules/update.js";

interface UpdateBudgetRequest {
    title?: string;
    note?: string;
    type?: "income" | "expense";
    amount?: number;
    done?: boolean;
    tags?: string[];
    updatedBy: string;
}

const budgetRequestSchema = {
    type: "object",
    required: ["updatedBy"],
    additionalProperties: true,
    properties: {
        title: { type: "string" },
        note: { type: "string" },
        type: { type: "string", enum: ["income", "expense"] },
        amount: { type: ["number", "string"] },
        done: { type: "boolean" },
        tags: { type: "array", items: { type: "string" }, default: [] },
        updatedBy: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
    },
};

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" },
    },
};

/** PATCH /api/budgets/:id - Updates a budget by ID with partial data. Returns 200 with result or 400 with error message. */
const updateBudgetRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.patch(
        "/api/budgets/:id",
        {
            schema: {
                params: {
                    type: "object",
                    required: ["id"],
                    properties: {
                        id: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
                    },
                },
                body: budgetRequestSchema,
                response: {
                    200: { type: "object" },
                    400: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            const { id } = request.params as { id: string };
            const body = request.body as UpdateBudgetRequest;
            try {
                const result = await updateBudget(id, body);
                return reply.code(200).send(result);
            } catch (error: any) {
                return reply.code(400).send({ error: error.message });
            }
        },
    );
    done();
};

export default updateBudgetRoutes;