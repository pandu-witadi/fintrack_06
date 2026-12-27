import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { createUser, type CreateUserInput } from "../modules/create.js";

const roles = ["user", "admin", "finance", "vendor", "guest", "govt"];
const types = ["indv", "corp", "govt", "other"];

const bankInfoBodySchema = {
    type: "array",
    items: {
        type: "object",
        additionalProperties: false,
        properties: {
            bank: { type: "string" },
            accountNo: { type: "string" },
            name: { type: "string" },
        },
    },
};

const depositBodySchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        total: { type: "number" },
        detail: {
            type: "array",
            items: {
                type: "object",
                additionalProperties: false,
                properties: {
                    sign: { type: "string", enum: ["+", "-"] },
                    amount: { type: "number" },
                    note: { type: "string" },
                    date: { type: "string" },
                },
            },
        },
    },
};

const depositResponseSchema = {
    type: "object",
    properties: {
        total: { type: "number" },
        detail: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    sign: { type: "string", enum: ["+", "-"] },
                    amount: { type: "number" },
                    note: { type: "string" },
                    date: { type: "string", format: "date-time" },
                    _id: { type: "string" },
                },
            },
        },
    },
};

const userBodyProperties = {
    email: { type: "string", format: "email", minLength: 1 },
    password: { type: "string", minLength: 1 },
    username: { type: "string" },
    fullname: { type: "string" },
    role: { type: "string", enum: roles },
    type: { type: "string", enum: types },
    bankInfo: bankInfoBodySchema,
    deposit: depositBodySchema,
};

const createBodySchema = {
    type: "object",
    required: ["email", "password", "username"],
    additionalProperties: false,
    properties: userBodyProperties,
};

const userResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        _id: { type: "string" },
        email: { type: "string" },
        username: { type: "string" },
        fullname: { type: "string" },
        role: { type: "string", enum: roles },
        type: { type: "string", enum: types },
        bankInfo: bankInfoBodySchema,
        deposit: depositResponseSchema,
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
        return reply.code(409).send({ error: "Email already exists" });
    }
    if (isValidationError(error)) {
        const message =
            error instanceof Error ? error.message : "Validation failed";
        return reply.code(400).send({ error: message });
    }
    throw error;
}

/** POST /api/users - Creates a new user. Hashes password if provided, saves user with deposit/bank info. Returns 201 with user data or 409/400 on error. */
const createUserRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.post<{ Body: CreateUserInput }>(
        "/api/users",
        {
            schema: {
                body: createBodySchema,
                response: {
                    201: userResponseSchema,
                    400: errorResponseSchema,
                    409: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const user = await createUser(request.body);
                return reply.code(201).send(user);
            } catch (error) {
                return sendWriteError(error, reply);
            }
        },
    );
    done();
};

export default createUserRoutes;