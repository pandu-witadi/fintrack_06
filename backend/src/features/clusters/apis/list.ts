import { FastifyInstance, FastifyPluginOptions } from "fastify";

import { listClustersByProject } from "../modules/list-by-project.js";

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

const clusterResponseSchema = {
    type: "array",
    items: {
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
    },
};

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" },
    },
};

/** GET /api/projects/:id/clusters - Lists all clusters for a project sorted by project.arrCluster order. Returns 200 with array of clusters. */
const listClustersByProjectRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.get<{ Params: IdParams }>(
        "/api/projects/:id/clusters",
        {
            schema: {
                params: idParamsSchema,
                response: {
                    200: clusterResponseSchema,
                    400: errorResponseSchema,
                    404: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            const clusters = await listClustersByProject(request.params.id);
            return reply.code(200).send(clusters);
        },
    );
    done();
};

export default listClustersByProjectRoutes;