import mongoose from "mongoose";
import { Transaction } from "../../../models/transaction.js";
import { Project } from "../../../models/project.js";

/** Deletes a transaction by ID. Removes transaction from project.arrTransaction. Throws error if not found. */
export async function deleteTransaction(id: string) {
    if (!mongoose.isValidObjectId(id)) {
        throw new Error("Invalid transaction ID");
    }

    // Find transaction to get project reference
    const transaction = await Transaction.findById(id, "project");
    if (!transaction) {
        throw new Error("Transaction not found");
    }

    // Remove transaction from project.arrTransaction
    await Project.findByIdAndUpdate(transaction.project, {
        $pull: { arrTransaction: id },
    });

    // Delete transaction
    await Transaction.findByIdAndDelete(id);

    return { deleted: true };
}