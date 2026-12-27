import mongoose, { Types } from "mongoose";
import { Budget } from "../../../models/budget.js";
import type { BudgetDoc } from "../../../models/budget.js";

/** Updates an existing budget by ID with partial data. Validates IDs and applies non-null updates. Throws error if budget not found. */
export async function updateBudget(id: string, data: {
    title?: string;
    note?: string;
    type?: "income" | "expense";
    amount?: number;
    done?: boolean;
    tags?: string[];
    updatedBy: string;
}): Promise<{ id: string }> {
    const { updatedBy } = data;

    if (!mongoose.isValidObjectId(id)) {
        throw new Error("Invalid budget ID");
    }
    if (!mongoose.isValidObjectId(updatedBy)) {
        throw new Error("Invalid user ID");
    }

    const updateData: Partial<BudgetDoc> = {};

    if (data.title !== undefined) {
        updateData.title = data.title;
    }
    if (data.note !== undefined) {
        updateData.note = data.note;
    }
    if (data.type !== undefined) {
        updateData.type = data.type;
    }
    if (data.amount !== undefined) {
        updateData.amount = typeof data.amount === "string" ? parseFloat(data.amount) : data.amount;
    }
    if (data.done !== undefined) {
        updateData.done = data.done;
    }
    if (data.tags !== undefined) {
        updateData.tags = data.tags;
    }

    updateData.updatedAt = new Date();
    updateData.updatedBy = new Types.ObjectId(updatedBy);

    const updatedBudget = await Budget.findByIdAndUpdate(id, updateData, { new: true, runValidators: true }) as BudgetDoc | null;

    if (!updatedBudget) {
        throw new Error("Budget not found");
    }

    return { id: (updatedBudget._id as Types.ObjectId).toString() };
}