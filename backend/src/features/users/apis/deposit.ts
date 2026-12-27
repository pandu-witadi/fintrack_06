import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";
import { getUserById } from "../modules/get-by-id.js";
import { User } from "../../../models/user.js";
import mongoose from "mongoose";

interface IdParams {
    id: string;
}

interface DepositBody {
    sign: "+" | "-";
    amount: number;
    note?: string;
    date?: string;
}

const depositBodySchema = {
    type: "object",
    required: ["sign", "amount"],
    additionalProperties: false,
    properties: {
        sign: { type: "string", enum: ["+", "-"] },
        amount: { type: "number" },
        note: { type: "string" },
        date: { type: "string" },
    },
};

const updateDepositBodySchema = {
    type: "object",
    required: [],
    additionalProperties: false,
    properties: {
        sign: { type: "string", enum: ["+", "-"] },
        amount: { type: "number" },
        note: { type: "string" },
        date: { type: "string" },
    },
};

const depositResponseSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        sign: { type: "string", enum: ["+", "-"] },
        amount: { type: "number" },
        note: { type: "string" },
        date: { type: "string", format: "date-time" },
    },
};

const depositDetailResponseSchema = {
    type: "array",
    items: depositResponseSchema,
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
        bankInfo: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    bank: { type: "string" },
                    accountNo: { type: "string" },
                    name: { type: "string" },
                },
            },
        },
        deposit: {
            type: "object",
            properties: {
                total: { type: "number" },
                detail: depositDetailResponseSchema,
            },
        },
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

const depositEntryIdParamsSchema = {
    type: "object",
    required: ["id", "depositId"],
    additionalProperties: false,
    properties: {
        id: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
        depositId: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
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

/** Calculates deposit total by summing positive entries and subtracting negative entries. */
function calculateDepositTotal(detail: any[]): number {
    let total = 0;
    if (detail) {
        for (const entry of detail) {
            const amount = Number(entry.amount) || 0;
            if (entry.sign === "-") {
                total -= amount;
            } else {
                total += amount;
            }
        }
    }
    return total;
}

/** POST /api/users/:id/deposit - Adds a deposit entry to user. Updates deposit.total based on sign (+/-). Returns 200 with updated user. */
const depositRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.post<{ Params: IdParams; Body: DepositBody }>(
        "/api/users/:id/deposit",
        {
            schema: {
                params: idParamsSchema,
                body: depositBodySchema,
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
                const { sign, amount, note, date } = request.body;

                const newDepositEntry: any = {
                    sign,
                    amount,
                    note: note || "",
                    date: date ? new Date(date) : new Date(),
                };

                const update: any = {
                    $push: { "deposit.detail": newDepositEntry },
                };

                if (sign === "-") {
                    update.$inc = { "deposit.total": -amount };
                } else {
                    update.$inc = { "deposit.total": amount };
                }

                const user = await User.findByIdAndUpdate(
                    id,
                    update,
                    { new: true, runValidators: true }
                ).select("-password");

                if (!user) {
                    return reply.code(404).send({ error: "User not found" });
                }

                const updatedTotal = calculateDepositTotal(user.deposit?.detail || []);

                return reply.code(200).send({
                    _id: user._id,
                    email: user.email,
                    username: user.username,
                    fullname: user.fullname,
                    role: user.role,
                    type: user.type,
                    bankInfo: user.bankInfo,
                    deposit: {
                        total: updatedTotal,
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

    /** PUT /api/users/:id/deposit/:depositId - Updates a deposit entry by ID. Recalculates deposit.total. Returns 200 with updated user. */
    fastify.put<{ Params: { id: string; depositId: string }; Body: DepositBody }>(
        "/api/users/:id/deposit/:depositId",
        {
            schema: {
                params: depositEntryIdParamsSchema,
                body: updateDepositBodySchema,
                response: {
                    200: userResponseSchema,
                    400: errorResponseSchema,
                    404: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const { id, depositId } = request.params;
                const { sign, amount, note, date } = request.body;

                const depositEntryId = new mongoose.Types.ObjectId(depositId);

                const user = await User.findById(id).select("-password");

                if (!user) {
                    return reply.code(404).send({ error: "User not found" });
                }

                const depositEntryIndex = user.deposit?.detail?.findIndex(
                    (entry) => entry._id?.toString() === depositId
                );

                if (depositEntryIndex === -1 || depositEntryIndex === undefined) {
                    return reply.code(404).send({ error: "Deposit entry not found" });
                }

                const oldEntry = user.deposit?.detail?.[depositEntryIndex];
                const oldAmount = Number(oldEntry?.amount) || 0;
                const oldSign = oldEntry?.sign || "+";

                let update: any = {
                    $set: {
                        "deposit.detail.$[elem]": {
                            sign,
                            amount,
                            note: note || "",
                            date: date ? new Date(date) : new Date(),
                        },
                    },
                };

                let oldTotal = calculateDepositTotal(user.deposit?.detail || []);

                let newTotal = oldTotal;

                if (oldSign === "-") {
                    newTotal += oldAmount;
                } else {
                    newTotal -= oldAmount;
                }

                if (sign === "-") {
                    newTotal -= amount;
                } else {
                    newTotal += amount;
                }

                update = {
                    $set: {
                        "deposit.detail.$[elem]": {
                            sign,
                            amount,
                            note: note || "",
                            date: date ? new Date(date) : new Date(),
                        },
                        "deposit.total": newTotal,
                    },
                };

                const updatedUser = await User.findByIdAndUpdate(
                    id,
                    update,
                    {
                        new: true,
                        runValidators: true,
                        arrayFilters: [{ "elem._id": depositEntryId }],
                    }
                ).select("-password");

                if (!updatedUser) {
                    return reply.code(404).send({ error: "User not found" });
                }

                return reply.code(200).send({
                    _id: updatedUser._id,
                    email: updatedUser.email,
                    username: updatedUser.username,
                    fullname: updatedUser.fullname,
                    role: updatedUser.role,
                    type: updatedUser.type,
                    bankInfo: updatedUser.bankInfo,
                    deposit: {
                        total: updatedUser.deposit?.total,
                        detail: (updatedUser.deposit?.detail || []).map((entry: any) => ({
                            _id: entry._id,
                            sign: entry.sign,
                            amount: entry.amount,
                            note: entry.note,
                            date: entry.date.toISOString(),
                        })),
                    },
                    createdAt: updatedUser.createdAt.toISOString(),
                });
            } catch (error) {
                return sendWriteError(error, reply);
            }
        },
    );

    /** DELETE /api/users/:id/deposit/:depositId - Removes a deposit entry by ID. Recalculates deposit.total. Returns 200 with updated user. */
    fastify.delete<{ Params: { id: string; depositId: string } }>(
        "/api/users/:id/deposit/:depositId",
        {
            schema: {
                params: depositEntryIdParamsSchema,
                response: {
                    200: userResponseSchema,
                    400: errorResponseSchema,
                    404: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const { id, depositId } = request.params;

                const user = await User.findById(id).select("-password");

                if (!user) {
                    return reply.code(404).send({ error: "User not found" });
                }

                const depositEntryIndex = user.deposit?.detail?.findIndex(
                    (entry) => entry._id?.toString() === depositId
                );

                if (depositEntryIndex === -1 || depositEntryIndex === undefined) {
                    return reply.code(404).send({ error: "Deposit entry not found" });
                }

                const entryToRemove = user.deposit?.detail?.[depositEntryIndex];
                const entryAmount = Number(entryToRemove?.amount) || 0;
                const entrySign = entryToRemove?.sign || "+";

                let update: any = {
                    $pull: {
                        "deposit.detail": { _id: new mongoose.Types.ObjectId(depositId) },
                    },
                };

                let newTotal = calculateDepositTotal(user.deposit?.detail || []);

                if (entrySign === "-") {
                    newTotal += entryAmount;
                } else {
                    newTotal -= entryAmount;
                }

                update.$set = { "deposit.total": newTotal };

                const updatedUser = await User.findByIdAndUpdate(
                    id,
                    update,
                    { new: true, runValidators: true }
                ).select("-password");

                if (!updatedUser) {
                    return reply.code(404).send({ error: "User not found" });
                }

                return reply.code(200).send({
                    _id: updatedUser._id,
                    email: updatedUser.email,
                    username: updatedUser.username,
                    fullname: updatedUser.fullname,
                    role: updatedUser.role,
                    type: updatedUser.type,
                    bankInfo: updatedUser.bankInfo,
                    deposit: {
                        total: updatedUser.deposit?.total,
                        detail: (updatedUser.deposit?.detail || []).map((entry: any) => ({
                            _id: entry._id,
                            sign: entry.sign,
                            amount: entry.amount,
                            note: entry.note,
                            date: entry.date.toISOString(),
                        })),
                    },
                    createdAt: updatedUser.createdAt.toISOString(),
                });
            } catch (error) {
                return sendWriteError(error, reply);
            }
        },
    );

    done();
};

export default depositRoutes;