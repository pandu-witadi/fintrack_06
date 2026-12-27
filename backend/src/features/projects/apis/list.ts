import { FastifyInstance, FastifyPluginOptions } from "fastify";

import { listAllProjects, type ListProjectsQuery } from "../modules/list-all.js";

const typs = ["project", "routine", "other"];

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
        finance: {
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
        },
        updatedBy: { type: "string" },
        createdAt: { type: "string", format: "date-time" },
        lastAccess: { type: "string", format: "date-time" },
    },
};

const listQuerySchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        active: { type: "boolean" },
        done: { type: "boolean" },
        typ: { type: "string", enum: typs },
        code: { type: "string" },
        title: { type: "string" },
        year: { type: "string" },
        tags: { type: "string" },
        page: { type: "integer", minimum: 1, default: 1 },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 25 },
        sortField: {
            type: "string",
            enum: ["code", "title", "typ", "active", "done", "stDate", "endDate", "createdAt"],
        },
        sortOrder: { type: "string", enum: ["asc", "desc"], default: "desc" },
    },
};

const listResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        data: { type: "array", items: projectResponseSchema },
        page: { type: "integer" },
        limit: { type: "integer" },
        total: { type: "integer" },
        totalPages: { type: "integer" },
    },
};

/** GET /api/projects - Lists projects with filtering, pagination, and sorting. Supports filtering by active, done, typ, code, title, year, tags. Returns paginated response. */
const listProjectsRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.get<{ Querystring: ListProjectsQuery }>(
        "/api/projects",
        {
            schema: {
                querystring: listQuerySchema,
                response: { 200: listResponseSchema },
            },
        },
        async (request, reply) => {
            const result = await listAllProjects(request.query);
            return reply.code(200).send(result);
        },
    );
    done();
};

export default listProjectsRoutes;