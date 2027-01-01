import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";

import { updateActual, type UpdateActualInput } from "../modules/update.js";

const errorResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        error: { type: "string" },
    },
};

const updateResponseSchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        updated: { type: "boolean" },
    },
};

/** PATCH /api/actuals/:id - Updates an actual entry by ID with partial data. Returns 200 with {updated: true} or 400 on error. */
const updateActualRoutes = (
    fastify: FastifyInstance,
    _options: FastifyPluginOptions,
    done: () => void,
) => {
    fastify.patch<{ Params: { id: string }; Body: UpdateActualInput }>(
        "/api/actuals/:id",
        {
            schema: {
                params: {
                    type: "object",
                    required: ["id"],
                    properties: {
                        id: { type: "string", pattern: "^[0-9a-fA-F]{24}$" },
                    },
                },
                body: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                        title: { type: "string" },
                        note: { type: "string" },
                        tags: { type: "array", items: { type: "string" } },
                        done: { type: "boolean" },
                        type: { type: "string", enum: ["income", "expense"] },
                        amount: { type: "number" },
                        exDate: { type: "string", format: "date-time" },
                        cluster: { type: ["string", "null"], pattern: "^[0-9a-fA-F]{24}$" },
                        assignedTo: { type: "string", nullable: true },
                        transaction: { type: ["string", "null"], pattern: "^[0-9a-fA-F]{24}$" },
                        updatedBy: { type: "string" },
                    },
                },
                response: {
                    200: updateResponseSchema,
                    400: errorResponseSchema,
                },
            },
        },
        async (request, reply) => {
            try {
                const actualId = String(request.params.id);
                const data = request.body as UpdateActualInput;
                await updateActual({ actualId, data });
                return reply.code(200).send({ updated: true });
            } catch (error) {
                return reply.code(400).send({ error: (error as Error).message });
            }
        },
    );
    done();
};

export default updateActualRoutes;