import { ObjectId } from "mongodb";
import mongoose from "mongoose";
import { Transaction } from "../../../models/transaction.js";

/** Gets a single transaction by ID. Returns null if not found. */
export async function getTransactionById(id: string) {
    if (!mongoose.isValidObjectId(id)) {
        throw new Error("Invalid transaction ID");
    }
    const transaction = await Transaction.findById(id).lean();
    return transaction;
}