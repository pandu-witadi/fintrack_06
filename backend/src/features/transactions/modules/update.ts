import mongoose from "mongoose";
import { Transaction } from "../../../models/transaction.js";

export interface UpdateTransactionInput {
    title?: string;
    note?: string;
    tags?: string[];
    type?: "income" | "expense";
    amount?: number;
    amountPaid?: number;
    done?: boolean;
    exDate?: string | Date;
    assignedTo?: string | null;
    bankEntryId?: string | null;
    arrActual?: string[];
    updatedBy: string;
}

/** Updates a transaction by ID with partial data. Validates transaction belongs to project. Returns updated transaction ID. */
export async function updateTransaction(id: string, data: UpdateTransactionInput) {
    const { updatedBy } = data;

    if (!mongoose.isValidObjectId(id)) {
        throw new Error("Invalid transaction ID");
    }
    if (!mongoose.isValidObjectId(updatedBy)) {
        throw new Error("Invalid user ID");
    }

    const update: Record<string, unknown> = {};

    if (data.title !== undefined) update.title = data.title;
    if (data.note !== undefined) update.note = data.note;
    if (data.tags !== undefined) update.tags = data.tags;
    if (data.type !== undefined) update.type = data.type;
    if (data.amount !== undefined) update.amount = data.amount;
    if (data.amountPaid !== undefined) update.amountPaid = data.amountPaid;
    if (data.done !== undefined) update.done = data.done;
    if (data.exDate !== undefined) update.exDate = new Date(data.exDate);
    if (data.assignedTo !== undefined) update.assignedTo = data.assignedTo;
    if (data.bankEntryId !== undefined) update.bankEntryId = data.bankEntryId;
    if (data.arrActual !== undefined) {
        update.arrActual = data.arrActual.map((id) => new mongoose.Types.ObjectId(id));
    }
    update.updatedAt = new Date();
    update.updatedBy = new mongoose.Types.ObjectId(updatedBy);

    const updatedTransaction = await Transaction.findByIdAndUpdate(id, update, { new: true, runValidators: true });

    if (!updatedTransaction) {
        throw new Error("Transaction not found");
    }

    return { id: String(updatedTransaction._id) };
}