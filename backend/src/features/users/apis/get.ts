import { FastifyInstance, FastifyPluginOptions } from "fastify";
import mongoose from "mongoose";

import { getUserById } from "../modules/get-by-id.js";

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
            _id: { type: "string" },
            bank: { type: "string" },
            accountNo: { type: "string" },
            name: { type: "string" },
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

/** GET /api/users/:id - Retrieves a user by ID including bankInfo and deposit arrays. Serializes ObjectIds and Dates for response. Returns 200 with user data or 404 if not found. */
const getUserByIdRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.get<{ Params: IdParams }>(
        "/api/users/:id",
        {
            schema: {
                params: idParamsSchema,
                response: { 200: userResponseSchema, 404: errorResponseSchema },
            },
        },
        async (request, reply) => {
            const user = await getUserById(request.params.id);
            if (!user) {
                return reply.code(404).send({ error: "User not found" });
            }
            const serializedBankInfo = (user.bankInfo || []).map(bank => ({
                _id: bank._id instanceof mongoose.Types.ObjectId ? bank._id.toString() : bank._id,
                bank: bank.bank,
                accountNo: bank.accountNo,
                name: bank.name,
            }));
            const serializedDepositDetail = (user.deposit?.detail || []).map((entry: any) => ({
                _id: entry._id instanceof mongoose.Types.ObjectId ? entry._id.toString() : entry._id,
                sign: entry.sign,
                amount: entry.amount,
                note: entry.note,
                date: entry.date instanceof Date ? entry.date.toISOString() : entry.date,
            }));
            return reply.code(200).send({
                _id: user._id instanceof mongoose.Types.ObjectId ? user._id.toString() : user._id,
                email: user.email,
                username: user.username,
                fullname: user.fullname,
                role: user.role,
                type: user.type,
                bankInfo: serializedBankInfo,
                deposit: {
                    total: user.deposit?.total,
                    detail: serializedDepositDetail,
                },
                createdAt: user.createdAt instanceof Date ? user.createdAt.toISOString() : user.createdAt,
                lastAccess: user.lastAccess instanceof Date ? user.lastAccess.toISOString() : user.lastAccess,
            });
        },
    );
    done();
};

export default getUserByIdRoutes;