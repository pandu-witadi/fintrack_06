import mongoose from "mongoose";
import { Actual } from "../../../models/actual.js";
import { Budget } from "../../../models/budget.js";
import { Project } from "../../../models/project.js";

export interface CloneBudgetToActualInput {
    budgetId: string;
    project: string;
    updatedBy: string;
    assignedTo?: string | null;
}

/** Clones a budget item to an actual entry. Validates budget exists and belongs to project. Creates actual, then adds actual ID to budget.arrActual and project.arrActual. */
export async function cloneBudgetToActual(input: CloneBudgetToActualInput) {
    const { budgetId, project, updatedBy, assignedTo } = input;

    if (!mongoose.isValidObjectId(budgetId)) {
        throw new Error("Invalid budget ID");
    }
    if (!mongoose.isValidObjectId(project)) {
        throw new Error("Invalid project ID");
    }
    if (!mongoose.isValidObjectId(updatedBy)) {
        throw new Error("Invalid user ID");
    }

    // Find budget and verify it belongs to project
    const budget = await Budget.findById(budgetId, "title note tags type amount done cluster project");
    if (!budget) {
        throw new Error("Budget not found");
    }
    if (budget.project.toString() !== project) {
        throw new Error("Budget does not belong to project");
    }

    // Create actual
    const actual = new Actual({
        title: budget.title,
        note: budget.note || "",
        tags: budget.tags || [],
        active: true,
        done: budget.done || false,
        type: budget.type,
        amount: budget.amount,
        project: project,
        cluster: budget.cluster || null,
        budget: budget._id,
        transaction: null,
        exDate: new Date(),
        assignedTo: assignedTo || null,
        updatedBy: updatedBy,
    });
    await actual.save();

    // Add actual ID to budget.arrActual
    await Budget.findByIdAndUpdate(budgetId, {
        $push: { arrActual: String(actual._id) },
    });

    // Add actual ID to project.arrActual
    await Project.findByIdAndUpdate(project, {
        $push: { arrActual: String(actual._id) },
    });

    return { id: String(actual._id) };
}