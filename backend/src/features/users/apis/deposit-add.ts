import { FastifyInstance, FastifyPluginOptions, FastifyReply } from "fastify";
import { User } from "../../../models/user.js";
import mongoose from "mongoose";
import { depositBodySchema, userResponseSchema, idParamsSchema, errorResponseSchema, sendWriteError, mapUserResponse, calculateDepositTotal } from "./deposit-schemas.js";

interface IdParams {
    id: string;
}

interface DepositBody {
    sign: "+" | "-";
    amount: number;
    note?: string;
    date?: string;
}

/** POST /api/users/:id/deposit - Adds a deposit entry to user. Imports schemas and helpers from deposit-schemas. Returns 200 with updated user. */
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
                const { id } = request.params as IdParams;
                const { sign, amount, note, date } = request.body as DepositBody;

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

                return reply.code(200).send(mapUserResponse(user));
            } catch (error) {
                return sendWriteError(error, reply);
            }
        },
    );

    done();
};

export default depositRoutes;