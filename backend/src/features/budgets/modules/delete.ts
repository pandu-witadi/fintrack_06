import mongoose from "mongoose";
import { Budget } from "../../../models/budget.js";
import { Cluster } from "../../../models/cluster.js";
import { Project } from "../../../models/project.js";

/** Deletes budgets by IDs after verifying none have actuals linked. Updates cluster.arrBudget and project.arrBudget to remove budget references. Returns false for invalid IDs or non-empty budgets. */
export async function deleteBudgetsByIds(ids: string[]) {
    const validIds = ids.filter(id => mongoose.isValidObjectId(id));
    if (validIds.length === 0) return false;

    const budgets = await Budget.find({ _id: { $in: validIds } }).lean();
    if (budgets.length === 0) return false;

    // Check if any budget has arrActual items - if so, cannot delete
    for (const budget of budgets) {
        if (budget.arrActual && budget.arrActual.length > 0) {
            return false;
        }
    }

    const clusterIds = budgets.map(b => (b as any).cluster).filter((id, idx, arr) => arr.indexOf(id) === idx);
    
    for (const clusterId of clusterIds) {
        await Cluster.findByIdAndUpdate(
            clusterId,
            { $pull: { arrBudget: { $in: validIds } } }
        );
    }

    const projectIds = budgets.map(b => (b as any).project).filter((id, idx, arr) => arr.indexOf(id) === idx);
    for (const projectId of projectIds) {
        await Project.findByIdAndUpdate(
            projectId,
            { $pull: { arrBudget: { $in: validIds } } }
        );
    }

    const result = await Budget.deleteMany({ _id: { $in: validIds } });
    return result.deletedCount > 0;
}