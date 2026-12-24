import mongoose from "mongoose";
import { Actual } from "../../../models/actual.js";
import { Budget } from "../../../models/budget.js";
import { Project } from "../../../models/project.js";

export interface CloneBudgetsToActualsInput {
    budgetIds: string[];
    project: string;
    updatedBy: string;
}

export async function cloneBudgetsToActuals(input: CloneBudgetsToActualsInput) {
    const { budgetIds, project, updatedBy } = input;

    if (budgetIds.length === 0) {
        throw new Error("No budgets selected");
    }
    if (!mongoose.isValidObjectId(project)) {
        throw new Error("Invalid project ID");
    }
    if (!mongoose.isValidObjectId(updatedBy)) {
        throw new Error("Invalid user ID");
    }

    // Validate all budget IDs and that they belong to project
    const budgets = await Budget.find({ _id: { $in: budgetIds }, project: project });
    if (budgets.length !== budgetIds.length) {
        throw new Error("Some budgets not found or do not belong to project");
    }

    // Create actuals and collect IDs
    const actualIds: string[] = [];
    const budgetIdsToUpdate: string[] = [];

    for (const budget of budgets) {
        const actual = new Actual({
            title: budget.title,
            note: budget.note || "",
            tags: budget.tags || [],
            active: true,
            done: budget.done || false,
            type: budget.type,
            amount: budget.amount,
            project: project,
            cluster: budget.cluster,
            budget: budget._id,
            transaction: null,
            exDate: new Date(),
            assignedTo: null,
            updatedBy: updatedBy,
        });
        await actual.save();
        actualIds.push(String(actual._id));
        budgetIdsToUpdate.push(String(budget._id));
    }

    // Update all budget.arrActual arrays
    await Budget.updateMany(
        { _id: { $in: budgetIdsToUpdate } },
        { $push: { arrActual: { $each: actualIds } } }
    );

    // Update project.arrActual once
    await Project.findByIdAndUpdate(project, {
        $push: { arrActual: { $each: actualIds } },
    });

    return { created: actualIds.length, actualIds };
}