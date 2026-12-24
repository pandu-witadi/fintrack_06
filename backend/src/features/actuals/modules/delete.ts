import mongoose from "mongoose";
import { Actual } from "../../../models/actual.js";
import { Budget } from "../../../models/budget.js";
import { Project } from "../../../models/project.js";

export interface DeleteActualInput {
    actualId: string;
}

export async function deleteActual(input: DeleteActualInput) {
    const { actualId } = input;

    if (!mongoose.isValidObjectId(actualId)) {
        throw new Error("Invalid actual ID");
    }

    // Find actual and get budget/project references
    const actual = await Actual.findById(actualId, "budget project");
    if (!actual) {
        throw new Error("Actual not found");
    }

    // Remove actual._id from budget.arrActual
    if (actual.budget) {
        await Budget.findByIdAndUpdate(actual.budget, {
            $pull: { arrActual: actualId },
        });
    }

    // Remove actual._id from project.arrActual
    await Project.findByIdAndUpdate(actual.project, {
        $pull: { arrActual: actualId },
    });

    // Hard delete actual document
    await Actual.findByIdAndDelete(actualId);

    return { deleted: true };
}