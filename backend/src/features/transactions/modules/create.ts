import mongoose from "mongoose";
import { Transaction } from "../../../models/transaction.js";
import { Project } from "../../../models/project.js";

export interface CreateTransactionInput {
    title: string;
    note?: string;
    tags?: string[];
    type: "income" | "expense";
    amount: number;
    amountPaid?: number;
    project: string;
    cluster?: string;
    assignedTo?: string | null;
    bankEntryId?: string;
    exDate: string | Date;
    updatedBy: string;
}

/** Creates a new transaction. Validates project exists and adds transaction to project.arrTransaction. Returns created transaction ID. */
export async function createTransaction(input: CreateTransactionInput) {
    const { title, note, tags, type, amount, amountPaid, project, cluster, assignedTo, bankEntryId, exDate, updatedBy } = input;

    console.log("[Backend createTransaction] Input:", JSON.stringify({ title, note, tags, type, amount, amountPaid, project, cluster, assignedTo, bankEntryId, exDate, updatedBy }, null, 2));

    if (!mongoose.isValidObjectId(project)) {
        throw new Error("Invalid project ID");
    }
    if (!mongoose.isValidObjectId(updatedBy)) {
        throw new Error("Invalid user ID");
    }
    if (cluster && !mongoose.isValidObjectId(cluster)) {
        throw new Error("Invalid cluster ID");
    }

    // Create transaction
    const transaction = new Transaction({
        title,
        note: note || "",
        tags: tags || [],
        active: true,
        type,
        amount,
        amountPaid: amountPaid ?? 0,
        project,
        cluster: cluster || null,
        arrActual: [],
        exDate: new Date(exDate),
        assignedTo: assignedTo || null,
        bankEntryId: bankEntryId || null,
        position: 0,
        done: false,
        updatedBy,
    });
    await transaction.save();
    console.log("[Backend createTransaction] Transaction saved:", transaction._id, "to project:", project);

    // Add transaction ID to project.arrTransaction
    await Project.findByIdAndUpdate(project, {
        $push: { arrTransaction: String(transaction._id) },
    });
    console.log("[Backend createTransaction] Added transaction to project.arrTransaction");

    // Return full transaction object
    const result = {
        _id: String(transaction._id),
        title: transaction.title,
        note: transaction.note,
        tags: transaction.tags,
        type: transaction.type,
        amount: transaction.amount,
        amountPaid: transaction.amountPaid,
        exDate: transaction.exDate,
        assignedTo: transaction.assignedTo,
        done: transaction.done,
        active: transaction.active,
        project: transaction.project,
        cluster: transaction.cluster,
        arrActual: transaction.arrActual,
        position: transaction.position,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
    };
    console.log("[Backend createTransaction] Returning result:", result);
    return result;
}