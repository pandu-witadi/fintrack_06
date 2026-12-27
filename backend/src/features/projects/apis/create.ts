import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { createProject, type CreateProjectInput } from "../modules/create.js";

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
    stDate: { type: "string" },
    endDate: { type: "string" },
    arrHeader: { type: "array", items: { type: "string" } },
    arrBudget: { type: "array", items: { type: "string" } },
    arrActual: { type: "array", items: { type: "string" } },
    arrTransaction: { type: "array", items: { type: "string" } },
    arrPicture: { type: "array", items: { type: "string" } },
    finance: financeSchema,
    updatedBy: { type: "string" },
};

const createBodySchema = {
    type: "object",
    required: ["code", "title"],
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
        stDate: { type: "string", format: "date-time" },
        endDate: { type: "string", format: "date-time" },
        arrHeader: { type: "array", items: { type: "string" } },
        arrBudget: { type: "array", items: { type: "string" } },
        arrActual: { type: "array", items: { type: "string" } },
        arrTransaction: { type: "array", items: { type: "string" } },
        arrPicture: { type: "array", items: { type: "string" } },
        finance: financeSchema,
        updatedBy: { type: "string" },
        createdAt: { type: "string", format: "date-time" },
        lastAccess: { type: "string", format: "date-time" },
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

/** POST /api/projects - Creates a new project with finance info, tags, dates. Returns 201 with project data or 409/400 on error. */
const createProjectRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.post<{ Body: CreateProjectInput }>(
        "/api/projects",
        {
            schema: {
                body: createBodySchema,
                response: {
                    201: projectResponseSchema,
                    400: errorResponseSchema,
                    409: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const project = await createProject(request.body);
                return reply.code(201).send(project);
            } catch (error) {
                return sendWriteError(error, reply);
            }
        },
    );
    done();
};

export default createProjectRoutes;