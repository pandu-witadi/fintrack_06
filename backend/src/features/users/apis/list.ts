import { FastifyInstance, FastifyPluginOptions } from "fastify";

import { listAllUsers, type ListUsersQuery } from "../modules/list-all.js";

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
        lastAccess: { type: "string", format: "date-time" },
    },
};

const listQuerySchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        role: { type: "string", enum: roles },
        type: { type: "string", enum: types },
        username: { type: "string" },
        depositMin: { type: "number" },
        depositMax: { type: "number" },
        page: { type: "integer", minimum: 1, default: 1 },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 25 },
        sortField: { type: "string", enum: ["username", "email", "role", "type", "deposit", "createdAt", "lastAccess"] },
        sortOrder: { type: "string", enum: ["asc", "desc"], default: "desc" },
    },
};

const listResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        data: { type: "array", items: userResponseSchema },
        page: { type: "integer" },
        limit: { type: "integer" },
        total: { type: "integer" },
        totalPages: { type: "integer" },
    },
};

/** GET /api/users - Lists users with filtering, pagination, and sorting. Supports filtering by role, type, username, deposit range. Returns paginated response. */
const listUsersRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.get<{ Querystring: ListUsersQuery }>(
        "/api/users",
        {
            schema: {
                querystring: listQuerySchema,
                response: { 200: listResponseSchema },
            },
        },
        async (request, reply) => {
            const result = await listAllUsers(request.query);
            return reply.code(200).send(result);
        },
    );
    done();
};

export default listUsersRoutes;