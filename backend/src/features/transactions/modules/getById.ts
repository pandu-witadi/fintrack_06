import { ObjectId } from "mongodb";
import mongoose from "mongoose";
import { Transaction } from "../../../models/transaction.js";
import { User } from "../../../models/user.js";

/** Gets a single transaction by ID. Returns null if not found. */
export async function getTransactionById(id: string) {
    if (!mongoose.isValidObjectId(id)) {
        throw new Error("Invalid transaction ID");
    }
    const transaction = await Transaction.findById(id).lean();
    if (!transaction) return null;

    // Enrich with assigned user's bankInfo if assignedTo exists
    if (transaction.assignedTo) {
        const user = await User.findById(transaction.assignedTo).select("username fullname bankInfo").lean();
        if (user) {
            (transaction as any).assignedToUser = {
                username: user.username,
                fullname: user.fullname,
                bankInfo: user.bankInfo || [],
            };
        }
    }

    return transaction;
}