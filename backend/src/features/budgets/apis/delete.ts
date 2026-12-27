import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { deleteBudgetsByIds } from "../modules/delete.js";

interface DeleteBudgetsBody {
    ids: string[];
}

const deleteBudgetsSchema = {
    body: {
        type: "object",
        required: ["ids"],
        additionalProperties: false,
        properties: {
            ids: {
                type: "array",
                items: { type: "string", pattern: "^[0-9a-fA-F]{24}$" }
            }
        }
    },
    response: {
        200: { type: "object", properties: { deleted: { type: "boolean" } } },
        400: { type: "object", properties: { error: { type: "string" } } },
        404: { type: "object", properties: { error: { type: "string" } } },
    },
};

/** DELETE /api/budgets - Deletes budgets by IDs. Validates no budgets have actuals linked. Returns 200 with deleted status or 404 if no budgets found. */
const deleteBudgetsRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.delete(
        "/api/budgets",
        {
            schema: deleteBudgetsSchema,
        },
        async (request, reply) => {
            const { ids } = request.body as DeleteBudgetsBody;
            const deleted = await deleteBudgetsByIds(ids);
            if (!deleted) {
                return reply.code(404).send({ error: "No budgets found" });
            }
            return reply.code(200).send({ deleted: true });
        },
    );
    done();
};

export default deleteBudgetsRoutes;