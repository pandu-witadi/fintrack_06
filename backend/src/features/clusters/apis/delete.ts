import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { deleteClusterById } from "../modules/delete.js";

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

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" },
    },
};

/** DELETE /api/clusters/:id - Deletes a cluster by ID if it has no budgets. Removes cluster from project.arrCluster. Returns 200 with deleted status or 404 if not found. */
const deleteClusterByIdRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.delete<{ Params: IdParams }>(
        "/api/clusters/:id",
        {
            schema: {
                params: idParamsSchema,
                response: {
                    200: { type: "object", properties: { deleted: { type: "boolean" } } },
                    400: errorResponseSchema,
                    404: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            const deleted = await deleteClusterById(request.params.id);
            if (!deleted) {
                return reply.code(404).send({ error: "Cluster not found" });
            }
            return reply.code(200).send({ deleted: true });
        },
    );
    done();
};

export default deleteClusterByIdRoutes;