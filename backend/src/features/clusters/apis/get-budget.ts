import { FastifyInstance, FastifyPluginOptions } from "fastify";

import { getBudgetDataByProjectId } from "../modules/get-budget.js";

interface IdParams {
    id: string;
}

const idParamsSchema = {
    type: "object",
    required: ["id"],
    additionalProperties: false,
    properties: {
        id: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
    },
};

const budgetDataResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        project: {
            type: "object",
            additionalProperties: false,
            properties: {
                _id: { type: "string" },
                code: { type: "string" },
                title: { type: "string" },
                arrCluster: { type: "array", items: { type: "string" } },
            },
        },
        clusters: {
            type: "array",
            items: {
                type: "object",
                additionalProperties: false,
                properties: {
                    _id: { type: "string" },
                    title: { type: "string" },
                    type: { type: "string", enum: ["income", "expense"] },
                    arrBudget: { type: "array", items: { type: "string" } },
                    project: { type: "string" },
                    updatedBy: { type: "string" },
                    createdAt: { type: "string", format: "date-time" },
                    budgets: {
                        type: "array",
                        items: {
                            type: "object",
                            additionalProperties: false,
                            properties: {
                                id: { type: "string" },
                                title: { type: "string" },
                                tags: { type: "array", items: { type: "string" } },
                                type: { type: "string", enum: ["income", "expense"] },
                                done: { type: "boolean" },
                                amount: { type: "number" },
                            },
                        },
                    },
                },
            },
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

/** GET /api/projects/:id/budget-data - Fetches budget data for a project including all clusters and their budgets. Returns 200 with budget data or 404 if project not found. */
const getBudgetDataRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.get<{ Params: IdParams }>(
        "/api/projects/:id/budget-data",
        {
            schema: {
                params: idParamsSchema,
                response: {
                    200: budgetDataResponseSchema,
                    400: errorResponseSchema,
                    404: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            const data = await getBudgetDataByProjectId(request.params.id);
            if (!data) {
                return reply.code(404).send({ error: "Project not found" });
            }
            return reply.code(200).send(data);
        },
    );
    done();
};

export default getBudgetDataRoutes;