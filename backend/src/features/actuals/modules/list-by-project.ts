import mongoose from "mongoose";
import { Actual } from "../../../models/actual.js";
import { Transaction } from "../../../models/transaction.js";

/** Lists all actual entries sorted by creation date descending. Returns all fields as lean documents with transaction type. */
export async function listAllActuals() {
    const actuals = await Actual.find({})
        .sort({ createdAt: -1 })
        .lean();

    // Populate transactionType for each actual
    const actualsWithTransactionType = await Promise.all(
        actuals.map(async (actual: any) => {
            if (actual.transaction) {
                const transaction = await Transaction.findById(actual.transaction).lean();
                return {
                    ...actual,
                    transactionType: transaction?.type || null,
                };
            }
            return {
                ...actual,
                transactionType: null,
            };
        })
    );

    return actualsWithTransactionType;
}