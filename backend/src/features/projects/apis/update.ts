import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { updateProjectById, type UpdateProjectInput } from "../modules/update.js";

interface IdParams {
    id: string;
}

const typs = ["project", "routine", "other"];

const financeSchema = {
    type: "object",
    properties: {
        budget: {
            type: "object",
            properties: {
                income: { type: "number" },
                expense: { type: "number" },
            },
        },
        actual: {
            type: "object",
            properties: {
                income: { type: "number" },
                expense: { type: "number" },
            },
        },
        transaction: {
            type: "object",
            properties: {
                income: { type: "number" },
                expense: { type: "number" },
            },
        },
    },
};

const projectBodyProperties = {
    code: { type: "string", minLength: 1 },
    title: { type: "string", minLength: 1 },
    note: { type: "string" },
    active: { type: "boolean" },
    done: { type: "boolean" },
    typ: { type: "string", enum: typs },
    tags: { type: "array", items: { type: "string" } },
    stDate: { type: "string", format: "date" },
    endDate: { type: "string", format: "date" },
    arrHeader: { type: "array", items: { type: "string" } },
    arrBudget: { type: "array", items: { type: "string" } },
    arrActual: { type: "array", items: { type: "string" } },
    arrTransaction: { type: "array", items: { type: "string" } },
    arrPicture: { type: "array", items: { type: "string" } },
    arrCluster: { type: "array", items: { type: "string" } },
    finance: financeSchema,
    updatedBy: { type: "string" },
};

const updateBodySchema = {
    type: "object",
    minProperties: 1,
    additionalProperties: false,
    properties: projectBodyProperties,
};

const projectResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        _id: { type: "string" },
        code: { type: "string" },
        title: { type: "string" },
        note: { type: "string" },
        active: { type: "boolean" },
        done: { type: "boolean" },
        typ: { type: "string", enum: typs },
        tags: { type: "array", items: { type: "string" } },
        stDate: { type: "string", format: "date" },
        endDate: { type: "string", format: "date" },
        arrHeader: { type: "array", items: { type: "string" } },
        arrBudget: { type: "array", items: { type: "string" } },
        arrActual: { type: "array", items: { type: "string" } },
        arrTransaction: { type: "array", items: { type: "string" } },
        arrPicture: { type: "array", items: { type: "string" } },
        arrCluster: { type: "array", items: { type: "string" } },
        finance: financeSchema,
        updatedBy: { type: "string" },
        createdAt: { type: "string", format: "date-time" },
        lastAccess: { type: "string", format: "date-time" },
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

/** Checks if error is a Mongoose duplicate key error (code 11000). */
function hasErrorCode(error: unknown, code: number): boolean {
    return (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code?: unknown }).code === code
    );
}

/** Validates if error is a Mongoose ValidationError. Returns true if error has name "ValidationError". */
function isValidationError(error: unknown): boolean {
    return (
        typeof error === "object" &&
        error !== null &&
        "name" in error &&
        (error as { name?: unknown }).name === "ValidationError"
    );
}

/** Sends write error response. Handles duplicate key error (409), ValidationError (400), and generic errors (rethrows). */
function sendWriteError(error: unknown, reply: FastifyReply) {
    if (hasErrorCode(error, 11000)) {
        return reply.code(409).send({ error: "Project code already exists" });
    }
    if (isValidationError(error)) {
        const message =
            error instanceof Error ? error.message : "Validation failed";
        return reply.code(400).send({ error: message });
    }
    throw error;
}

/** PATCH /api/projects/:id - Updates a project by ID with partial data. Returns 200 with updated project or 404 if not found. */
const updateProjectByIdRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.patch<{ Params: IdParams; Body: UpdateProjectInput }>(
        "/api/projects/:id",
        {
            schema: {
                params: idParamsSchema,
                body: updateBodySchema,
                response: {
                    200: projectResponseSchema,
                    400: errorResponseSchema,
                    404: errorResponseSchema,
                    409: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const project = await updateProjectById(
                    request.params.id,
                    request.body,
                );
                if (!project) {
                    return reply.code(404).send({ error: "Project not found" });
                }
                return reply.code(200).send(project);
            } catch (error) {
                return sendWriteError(error, reply);
            }
        },
    );
    done();
};

export default updateProjectByIdRoutes;