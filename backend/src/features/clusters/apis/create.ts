import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { createCluster, type CreateClusterInput } from "../modules/create.js";

const types = ["income", "expense"];

const clusterBodyProperties = {
    title: { type: "string", minLength: 1 },
    type: { type: "string", enum: types },
    project: { type: "string" },
    arrBudget: { type: "array", items: { type: "string" } },
    tags: { type: "array", items: { type: "string" } },
    updatedBy: { type: "string" },
};

const createBodySchema = {
    type: "object",
    required: ["title", "type", "project"],
    properties: {
        ...clusterBodyProperties,
        arrBudget: { type: "array", items: { type: "string" }, default: [] },
    },
};

const clusterResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        _id: { type: "string" },
        title: { type: "string" },
        type: { type: "string", enum: types },
        project: { type: "string" },
        arrBudget: { type: "array", items: { type: "string" } },
        tags: { type: "array", items: { type: "string" } },
        updatedBy: { type: "string" },
        createdAt: { type: "string", format: "date-time" },
    },
};

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" },
    },
};

/** Validates if error is a Mongoose ValidationError. Returns true if error has name "ValidationError". */
function isValidationError(error: unknown): boolean {
    return (
        typeof error === "object" &&
        error !== null &&
        "name" in error &&
        (error as { name?: unknown }).name === "ValidationError"
    );
}

/** Sends write error response. Handles ValidationError (400) and generic errors (rethrows). */
function sendWriteError(error: unknown, reply: FastifyReply) {
    if (isValidationError(error)) {
        const message =
            error instanceof Error ? error.message : "Validation failed";
        return reply.code(400).send({ error: message });
    }
    throw error;
}

/** POST /api/clusters - Creates a new cluster in a project. Adds cluster ID to project.arrCluster. Returns 201 with cluster data or 400 on error. */
const createClusterRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.post<{ Body: CreateClusterInput }>(
        "/api/clusters",
        {
            schema: {
                body: createBodySchema,
                response: {
                    201: clusterResponseSchema,
                    400: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const cluster = await createCluster(request.body);
                return reply.code(201).send(cluster);
            } catch (error) {
                return sendWriteError(error, reply);
            }
        },
    );
    done();
};

export default createClusterRoutes;