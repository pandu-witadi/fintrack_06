import { FastifyInstance, FastifyPluginOptions } from "fastify";
import { createBudget } from "../modules/create.js";

interface BudgetRequest {
    title: string;
    type: "income" | "expense";
    amount: number;
    cluster: string;
    project: string;
    tags?: string[];
    updatedBy: string;
}

const budgetRequestSchema = {
    type: "object",
    required: ["title", "type", "amount", "cluster", "project", "updatedBy"],
    additionalProperties: true,
    properties: {
        title: { type: "string" },
        type: { type: "string", enum: ["income", "expense"] },
        amount: { type: ["number", "string"] },
        cluster: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
        project: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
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

/** POST /api/budgets - Creates a new budget by calling createBudget module. Returns 201 on success or 400 with error message. */
const createBudgetRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.post(
        "/api/budgets",
        {
            schema: {
                body: budgetRequestSchema,
                response: {
                    201: { type: "object" },
                    400: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            const body = request.body as BudgetRequest;
            try {
                const result = await createBudget(body);
                return reply.code(201).send(result);
            } catch (error: any) {
                return reply.code(400).send({ error: error.message });
            }
        },
    );
    done();
};

export default createBudgetRoutes;