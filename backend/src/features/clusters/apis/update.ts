import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { updateClusterById, type UpdateClusterInput } from "../modules/update.js";

interface IdParams {
    id: string;
}

const types = ["income", "expense"];

const clusterBodyProperties = {
    title: { type: "string", minLength: 1 },
    type: { type: "string", enum: types },
    arrBudget: { type: "array", items: { type: "string" } },
    tags: { type: "array", items: { type: "string" } },
    updatedBy: { type: "string" },
};

const updateBodySchema = {
    type: "object",
    minProperties: 1,
    additionalProperties: false,
    properties: clusterBodyProperties,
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

/** PATCH /api/clusters/:id - Updates a cluster by ID with partial data. Returns 200 with updated cluster or 404 if not found. */
const updateClusterByIdRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.patch<{ Params: IdParams; Body: UpdateClusterInput }>(
        "/api/clusters/:id",
        {
            schema: {
                params: idParamsSchema,
                body: updateBodySchema,
                response: {
                    200: clusterResponseSchema,
                    400: errorResponseSchema,
                    404: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const cluster = await updateClusterById(
                    request.params.id,
                    request.body,
                );
                if (!cluster) {
                    return reply.code(404).send({ error: "Cluster not found" });
                }
                return reply.code(200).send(cluster);
            } catch (error) {
                return sendWriteError(error, reply);
            }
        },
    );
    done();
};

export default updateClusterByIdRoutes;