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
    exDate: string | Date;
    updatedBy: string;
}

/** Creates a new transaction. Validates project exists and adds transaction to project.arrTransaction. Returns created transaction ID. */
export async function createTransaction(input: CreateTransactionInput) {
    const { title, note, tags, type, amount, amountPaid, project, cluster, assignedTo, exDate, updatedBy } = input;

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
        position: 0,
        done: false,
        updatedBy,
    });
    await transaction.save();

    // Add transaction ID to project.arrTransaction
    await Project.findByIdAndUpdate(project, {
        $push: { arrTransaction: String(transaction._id) },
    });

    return { _id: String(transaction._id) };
}