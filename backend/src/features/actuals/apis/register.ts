import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { cloneBudgetToActual, type CloneBudgetToActualInput } from "../modules/create.js";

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

/** POST /api/actuals/register - Registers an actual entry from a budget. Creates actual document, updates budget.arrActual and project.arrActual. Returns 201 with actual data or 400 on error. */
const registerActualRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.post<{ Body: CloneBudgetToActualInput }>(
        "/api/actuals/register",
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
                    201: {
                        type: "object",
                        properties: {
                            id: { type: "string" },
                        },
                    },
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

export default registerActualRoutes;