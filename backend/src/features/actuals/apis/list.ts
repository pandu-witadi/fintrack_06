import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { listAllActuals } from "../modules/list-by-project.js";

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" },
    },
};

const listResponseSchema = {
    type: "array",
    items: {
        type: "object",
        additionalProperties: false,
        properties: {
            _id: { type: "string" },
            title: { type: "string" },
            type: { type: "string", enum: ["income", "expense"] },
            amount: { type: "number" },
            exDate: { type: "string", format: "date-time" },
            budget: { type: "string" },
            cluster: { type: "string" },
            project: { type: "string" },
            done: { type: "boolean" },
            tags: { type: "array", items: { type: "string" } },
            transaction: { type: ["string", "null"] },
            transactionType: { type: ["string", "null"], enum: ["income", "expense"] },
            assignedTo: { type: ["string", "null"] },
        },
    },
};

/** GET /api/actuals - Lists all actual entries sorted by creation date descending. Returns 200 with array of actuals or 400 on error. */
const listActualsRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.get(
        "/api/actuals",
        {
            schema: {
                response: {
                    200: listResponseSchema,
                    400: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const actuals = await listAllActuals();
                return reply.code(200).send(actuals);
            } catch (error) {
                return reply.code(400).send({ error: (error as Error).message });
            }
        },
    );
    done();
};

export default listActualsRoutes;