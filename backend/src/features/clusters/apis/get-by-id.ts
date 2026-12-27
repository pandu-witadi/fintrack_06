import { FastifyInstance, FastifyPluginOptions } from "fastify";

import { getClusterById } from "../modules/get-by-id.js";

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" },
    },
};

const clusterResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        _id: { type: "string" },
        title: { type: "string" },
        type: { type: "string", enum: ["income", "expense"] },
        project: { type: "string" },
        arrBudget: { type: "array", items: { type: "string" } },
        tags: { type: "array", items: { type: "string" } },
        updatedBy: { type: "string" },
        createdAt: { type: "string", format: "date-time" },
    },
};

/** GET /api/clusters/:id - Retrieves a cluster by ID. Returns 200 with cluster data or 404 if not found. */
const getClusterByIdRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.get(
        "/api/clusters/:id",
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
                    200: clusterResponseSchema,
                    404: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const params = request.params as { id: string };
                const cluster = await getClusterById(params.id);
                return reply.code(200).send(cluster);
            } catch (error: any) {
                return reply.code(404).send({ error: error.message });
            }
        },
    );
    done();
};

export default getClusterByIdRoutes;