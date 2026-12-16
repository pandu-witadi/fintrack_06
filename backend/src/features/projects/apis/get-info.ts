import { FastifyInstance, FastifyPluginOptions } from "fastify";

import { getProjectInfoById } from "../modules/get-info.js";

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

const projectInfoResponseSchema = {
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

const getProjectInfoByIdRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.get<{ Params: IdParams }>(
        "/api/projects/:id/info",
        {
            schema: {
                params: idParamsSchema,
                response: { 200: projectInfoResponseSchema, 404: errorResponseSchema },
            },
        },
        async (request, reply) => {
            const project = await getProjectInfoById(request.params.id);
            if (!project) {
                return reply.code(404).send({ error: "Project not found" });
            }
            return reply.code(200).send(project);
        },
    );
    done();
};

export default getProjectInfoByIdRoutes;