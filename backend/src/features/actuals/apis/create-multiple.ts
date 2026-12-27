import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { cloneBudgetsToActuals, type CloneBudgetsToActualsInput } from "../modules/create-multiple.js";

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" },
    },
};

const batchResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        created: { type: "number" },
        actualIds: { type: "array", items: { type: "string" } },
    },
};

/** POST /api/actuals/batch - Clones multiple budgets to actuals in one project. Updates all budget.arrActual and project.arrActual arrays at once. Returns 201 with created count and IDs. */
const createBatchActualRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.post<{ Body: CloneBudgetsToActualsInput }>(
        "/api/actuals/batch",
        {
            schema: {
                body: {
                    type: "object",
                    required: ["budgetIds", "project", "updatedBy"],
                    properties: {
                        budgetIds: {
                            type: "array",
                            items: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
                            minItems: 1,
                        },
                        project: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
                        updatedBy: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
                    },
                },
                response: {
                    201: batchResponseSchema,
                    400: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const result = await cloneBudgetsToActuals(request.body);
                return reply.code(201).send(result);
            } catch (error) {
                return reply.code(400).send({ error: (error as Error).message });
            }
        },
    );
    done();
};

export default createBatchActualRoutes;