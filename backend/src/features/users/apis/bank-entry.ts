import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";
import { getUserById } from "../modules/get-by-id.js";
import { User } from "../../../models/user.js";
import mongoose from "mongoose";

interface IdParams {
    id: string;
}

interface BankEntryBody {
    bank: string;
    accountNo: string;
    name: string;
}

const bankEntryBodySchema = {
    type: "object",
    required: ["bank", "accountNo", "name"],
    additionalProperties: false,
    properties: {
        bank: { type: "string" },
        accountNo: { type: "string" },
        name: { type: "string" },
    },
};

const bankEntryResponseSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        bank: { type: "string" },
        accountNo: { type: "string" },
        name: { type: "string" },
    },
};

const bankEntryIdParamsSchema = {
    type: "object",
    required: ["id", "bankEntryId"],
    additionalProperties: false,
    properties: {
        id: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
        bankEntryId: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
    },
};

const bankInfoResponseSchema = {
    type: "array",
    items: bankEntryResponseSchema,
};

const userResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        _id: { type: "string" },
        email: { type: "string" },
        username: { type: "string" },
        fullname: { type: "string" },
        role: { type: "string" },
        type: { type: "string" },
        bankInfo: bankInfoResponseSchema,
        deposit: {
            type: "object",
            properties: {
                total: { type: "number" },
                detail: {
                    type: "array",
                    items: {
                        type: "object",
                        properties: {
                            _id: { type: "string" },
                            sign: { type: "string", enum: ["+", "-"] },
                            amount: { type: "number" },
                            note: { type: "string" },
                            date: { type: "string", format: "date-time" },
                        },
                    },
                },
            },
        },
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

/** Sends write error response. Handles duplicate key error (409), ValidationError (400), and generic errors (rethrows). */
function sendWriteError(error: unknown, reply: FastifyReply) {
    const hasErrorCode = (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code?: unknown }).code === 11000
    );
    if (hasErrorCode) {
        return reply.code(409).send({ error: "Email already exists" });
    }
    const isValidationError = (
        typeof error === "object" &&
        error !== null &&
        "name" in error &&
        (error as { name?: unknown }).name === "ValidationError"
    );
    if (isValidationError) {
        const message = error instanceof Error ? error.message : "Validation failed";
        return reply.code(400).send({ error: message });
    }
    throw error;
}

/** POST /api/users/:id/bank-entry - Adds a bank entry to user's bankInfo array with new ObjectId. Returns 200 with updated user. */
const bankEntryRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.post<{ Params: IdParams; Body: BankEntryBody }>(
        "/api/users/:id/bank-entry",
        {
            schema: {
                params: idParamsSchema,
                body: bankEntryBodySchema,
                response: {
                    200: userResponseSchema,
                    400: errorResponseSchema,
                    404: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const { id } = request.params;
                const { bank, accountNo, name } = request.body;

                const newBankEntry = {
                    _id: new mongoose.Types.ObjectId(),
                    bank,
                    accountNo,
                    name,
                };

                const update = {
                    $push: { "bankInfo": newBankEntry },
                };

                const user = await User.findByIdAndUpdate(
                    id,
                    update,
                    { new: true, runValidators: true }
                ).select("-password");

                if (!user) {
                    return reply.code(404).send({ error: "User not found" });
                }

                return reply.code(200).send({
                    _id: user._id,
                    email: user.email,
                    username: user.username,
                    fullname: user.fullname,
                    role: user.role,
                    type: user.type,
                    bankInfo: user.bankInfo,
                    deposit: {
                        total: user.deposit?.total,
                        detail: (user.deposit?.detail || []).map((entry: any) => ({
                            _id: entry._id,
                            sign: entry.sign,
                            amount: entry.amount,
                            note: entry.note,
                            date: entry.date.toISOString(),
                        })),
                    },
                    createdAt: user.createdAt.toISOString(),
                });
            } catch (error) {
                return sendWriteError(error, reply);
            }
        },
    );

    /** DELETE /api/users/:id/bank-entry/:bankEntryId - Removes a bank entry by ID from bankInfo array. Returns 200 with updated user. */
    fastify.delete<{ Params: { id: string; bankEntryId: string } }>(
        "/api/users/:id/bank-entry/:bankEntryId",
        {
            schema: {
                params: bankEntryIdParamsSchema,
                response: {
                    200: userResponseSchema,
                    400: errorResponseSchema,
                    404: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const { id, bankEntryId } = request.params;

                const update = {
                    $pull: { "bankInfo": { _id: bankEntryId } },
                };

                const user = await User.findByIdAndUpdate(
                    id,
                    update,
                    { new: true, runValidators: true }
                ).select("-password");

                if (!user) {
                    return reply.code(404).send({ error: "User not found" });
                }

                return reply.code(200).send({
                    _id: user._id,
                    email: user.email,
                    username: user.username,
                    fullname: user.fullname,
                    role: user.role,
                    type: user.type,
                    bankInfo: user.bankInfo,
                    deposit: {
                        total: user.deposit?.total,
                        detail: (user.deposit?.detail || []).map((entry: any) => ({
                            _id: entry._id,
                            sign: entry.sign,
                            amount: entry.amount,
                            note: entry.note,
                            date: entry.date.toISOString(),
                        })),
                    },
                    createdAt: user.createdAt.toISOString(),
                });
            } catch (error) {
                return sendWriteError(error, reply);
            }
        },
    );

    /** PATCH /api/users/:id/bank-entry/:bankEntryId - Updates a bank entry by ID. Returns 200 with updated user. */
    fastify.patch<{ Params: { id: string; bankEntryId: string }; Body: BankEntryBody }>(
        "/api/users/:id/bank-entry/:bankEntryId",
        {
            schema: {
                params: bankEntryIdParamsSchema,
                body: bankEntryBodySchema,
                response: {
                    200: userResponseSchema,
                    400: errorResponseSchema,
                    404: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const { id, bankEntryId } = request.params;
                const { bank, accountNo, name } = request.body;

                const update = {
                    $set: {
                        "bankInfo.$[elem].bank": bank,
                        "bankInfo.$[elem].accountNo": accountNo,
                        "bankInfo.$[elem].name": name,
                    },
                };

                const user = await User.findByIdAndUpdate(
                    id,
                    update,
                    {
                        new: true,
                        runValidators: true,
                        arrayFilters: [{ "elem._id": bankEntryId }],
                    }
                ).select("-password");

                if (!user) {
                    return reply.code(404).send({ error: "User not found" });
                }

                return reply.code(200).send({
                    _id: user._id,
                    email: user.email,
                    username: user.username,
                    fullname: user.fullname,
                    role: user.role,
                    type: user.type,
                    bankInfo: user.bankInfo,
                    deposit: {
                        total: user.deposit?.total,
                        detail: (user.deposit?.detail || []).map((entry: any) => ({
                            _id: entry._id,
                            sign: entry.sign,
                            amount: entry.amount,
                            note: entry.note,
                            date: entry.date.toISOString(),
                        })),
                    },
                    createdAt: user.createdAt.toISOString(),
                });
            } catch (error) {
                return sendWriteError(error, reply);
            }
        },
    );

    done();
};

export default bankEntryRoutes;