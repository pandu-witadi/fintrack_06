import { FastifyInstance, FastifyPluginOptions } from "fastify";

import { getUserById } from "../modules/get-by-id.js";

interface IdParams {
    id: string;
}

const roles = ["user", "admin", "finance", "vendor", "guest", "government"];
const types = ["individual", "corporate", "government", "other"];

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
            return reply.code(200).send(user);
        },
    );
    done();
};

export default getUserByIdRoutes;
