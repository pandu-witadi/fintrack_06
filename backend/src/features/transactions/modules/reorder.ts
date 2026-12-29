import mongoose from "mongoose";
import { Transaction } from "../../../models/transaction.js";
import { Project } from "../../../models/project.js";

/** Reorders transactions by updating their position values. Validates all transactions belong to project. Updates project.arrTransaction with new order. */
export async function reorderTransactions(projectId: string, transactionIds: string[]) {
    if (!mongoose.isValidObjectId(projectId)) {
        throw new Error("Invalid project ID");
    }

    // Validate all transaction IDs exist and belong to this project
    const transactions = await Transaction.find({
        _id: { $in: transactionIds },
        project: projectId,
    }).lean();

    if (transactions.length !== transactionIds.length) {
        throw new Error("Some transactions do not belong to this project");
    }

    // Update position for each transaction based on order
    const updateOps = transactionIds.map((id, index) => ({
        updateOne: {
            filter: { _id: id },
            update: { position: index },
        },
    }));

    await Promise.all(updateOps.map(op => Transaction.updateOne(op.updateOne.filter, op.updateOne.update)));

    // Update project with new transaction order
    await Project.findByIdAndUpdate(projectId, {
        arrTransaction: transactionIds,
    });

    return { reordered: true };
}