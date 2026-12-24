import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { cloneBudgetToActual, type CloneBudgetToActualInput } from "../modules/create.js";

const types = ["income", "expense"];

const actualResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        _id: { type: "string" },
        title: { type: "string" },
        type: { type: "string", enum: types },
        amount: { type: "number" },
        done: { type: "boolean" },
        budget: { type: "string" },
        cluster: { type: "string" },
        project: { type: "string" },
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

function isValidationError(error: unknown): boolean {
    return (
        typeof error === "object" &&
        error !== null &&
        "name" in error &&
        (error as { name?: unknown }).name === "ValidationError"
    );
}

function sendWriteError(error: unknown, reply: FastifyReply) {
    if (isValidationError(error)) {
        const message =
            error instanceof Error ? error.message : "Validation failed";
        return reply.code(400).send({ error: message });
    }
    throw error;
}

const createActualRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.post<{ Body: CloneBudgetToActualInput }>(
        "/api/actuals",
        {
            schema: {
                body: {
                    type: "object",
                    required: ["budgetId", "project", "updatedBy"],
                    properties: {
                        budgetId: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
                        project: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
                        updatedBy: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
                    },
                },
                response: {
                    201: actualResponseSchema,
                    400: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const actual = await cloneBudgetToActual(request.body);
                return reply.code(201).send(actual);
            } catch (error) {
                return sendWriteError(error, reply);
            }
        },
    );
    done();
};

export default createActualRoutes;