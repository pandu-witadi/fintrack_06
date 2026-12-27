import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { updateUserById, type UpdateUserInput } from "../modules/update.js";

interface IdParams {
    id: string;
}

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

const updateBodySchema = {
    type: "object",
    minProperties: 1,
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
        return reply.code(409).send({ error: "Email already exists" });
    }
    if (isValidationError(error)) {
        const message =
            error instanceof Error ? error.message : "Validation failed";
        return reply.code(400).send({ error: message });
    }
    throw error;
}

/** PATCH /api/users/:id - Updates a user by ID with partial data. Hashes new password if provided. Returns 200 with updated user or 404 if not found. */
const updateUserByIdRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.patch<{ Params: IdParams; Body: UpdateUserInput }>(
        "/api/users/:id",
        {
            schema: {
                params: idParamsSchema,
                body: updateBodySchema,
                response: {
                    200: userResponseSchema,
                    400: errorResponseSchema,
                    404: errorResponseSchema,
                    409: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const user = await updateUserById(
                    request.params.id,
                    request.body,
                );
                if (!user) {
                    return reply.code(404).send({ error: "User not found" });
                }
                return reply.code(200).send(user);
            } catch (error) {
                return sendWriteError(error, reply);
            }
        },
    );
    done();
};

export default updateUserByIdRoutes;