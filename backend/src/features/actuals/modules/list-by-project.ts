import mongoose from "mongoose";
import { Actual } from "../../../models/actual.js";
import { Transaction } from "../../../models/transaction.js";

/** Lists all actual entries sorted by creation date descending. Returns all fields as lean documents with transaction type and transaction as string ID. */
export async function listAllActuals() {
    const actuals = await Actual.find({})
        .sort({ createdAt: -1 })
        .lean();

    // Populate transactionType for each actual and convert transaction ObjectId to string
    const actualsWithTransactionType = await Promise.all(
        actuals.map(async (actual: any) => {
            const transactionId = actual.transaction ? String(actual.transaction) : null;
            if (transactionId) {
                const transaction = await Transaction.findById(transactionId).lean();
                return {
                    ...actual,
                    transaction: transactionId,
                    transactionType: transaction?.type || null,
                };
            }
            return {
                ...actual,
                transaction: null,
                transactionType: null,
            };
        })
    );

    return actualsWithTransactionType;
}