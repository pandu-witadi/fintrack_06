import mongoose from "mongoose";
import { Actual } from "../../../models/actual.js";

export interface UpdateActualInput {
    title?: string;
    note?: string;
    tags?: string[];
    done?: boolean;
    type?: "income" | "expense";
    amount?: number;
    exDate?: string;
    cluster?: string | null;
    assignedTo?: string | null;
    transaction?: string | null;
    updatedBy?: string;
}

/** Updates an actual entry by ID with partial data. Only includes defined fields in the update. Throws error if actual not found. */
export async function updateActual(input: { actualId: string; data: UpdateActualInput }) {
    const { actualId, data } = input;

    if (!mongoose.isValidObjectId(actualId)) {
        throw new Error("Invalid actual ID");
    }

    // Build update object, only including defined fields
    const update: Record<string, unknown> = {};
    
    if (data.title !== undefined) update.title = data.title;
    if (data.note !== undefined) update.note = data.note;
    if (data.tags !== undefined) update.tags = data.tags;
    if (data.done !== undefined) update.done = data.done;
    if (data.type !== undefined) update.type = data.type;
    if (data.amount !== undefined) update.amount = data.amount;
    if (data.exDate !== undefined) update.exDate = data.exDate;
    if (data.assignedTo !== undefined) update.assignedTo = data.assignedTo;
    if (data.transaction !== undefined) update.transaction = data.transaction ? new mongoose.Types.ObjectId(data.transaction) : null;
    if (data.cluster !== undefined) update.cluster = data.cluster ? new mongoose.Types.ObjectId(data.cluster) : null;
    if (data.updatedBy !== undefined) update.updatedBy = data.updatedBy;

    const updatedActual = await Actual.findByIdAndUpdate(actualId, update, { new: true });

    if (!updatedActual) {
        throw new Error("Actual not found");
    }

    return { updated: true };
}