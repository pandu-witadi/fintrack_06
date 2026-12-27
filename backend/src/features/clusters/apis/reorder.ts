import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { reorderClusters } from "../modules/reorder.js";

interface IdParams {
    id: string;
}

const reorderBodySchema = {
    type: "object",
    required: ["clusterIds"],
    additionalProperties: false,
    properties: {
        clusterIds: {
            type: "array",
            items: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
        },
    },
};

const projectResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        _id: { type: "string" },
        code: { type: "string" },
        title: { type: "string" },
        arrCluster: { type: "array", items: { type: "string" } },
    },
};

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

/** PATCH /api/projects/:id/clusters/order - Reorders clusters within a project. Validates all clusters belong to project. Returns 200 with updated project or 400/404 on error. */
const reorderClustersRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.patch<{ Params: IdParams; Body: { clusterIds: string[] } }>(
        "/api/projects/:id/clusters/order",
        {
            schema: {
                params: idParamsSchema,
                body: reorderBodySchema,
                response: {
                    200: projectResponseSchema,
                    400: errorResponseSchema,
                    404: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const project = await reorderClusters(
                    request.params.id,
                    request.body.clusterIds,
                );
                if (!project) {
                    return reply.code(404).send({ error: "Project not found" });
                }
                return reply.code(200).send(project);
            } catch (error) {
                const message = error instanceof Error ? error.message : "Failed to reorder clusters";
                return reply.code(400).send({ error: message });
            }
        },
    );
    done();
};

export default reorderClustersRoutes;