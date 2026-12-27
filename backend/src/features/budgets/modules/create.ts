import mongoose, { Types } from "mongoose";
import { Budget } from "../../../models/budget.js";
import { Cluster } from "../../../models/cluster.js";
import { Project } from "../../../models/project.js";
import type { BudgetDoc } from "../../../models/budget.js";

/** Creates a new budget for a cluster within a project. Validates cluster ownership, then saves budget and updates cluster.arrBudget and project.arrBudget with the new budget ID. Throws errors for invalid IDs or cluster-project mismatch. */
export async function createBudget(data: {
    title: string;
    type: "income" | "expense";
    amount: number | string;
    cluster: string;
    project: string;
    tags?: string[];
    updatedBy: string;
}): Promise<{ id: string }> {
    const { title, type, cluster, project, tags, updatedBy } = data;
    const amount = typeof data.amount === "string" ? parseFloat(data.amount) : data.amount;

    if (!mongoose.isValidObjectId(cluster)) {
        throw new Error("Invalid cluster ID");
    }
    if (!mongoose.isValidObjectId(project)) {
        throw new Error("Invalid project ID");
    }
    if (!mongoose.isValidObjectId(updatedBy)) {
        throw new Error("Invalid user ID");
    }
    if (isNaN(amount)) {
        throw new Error("Invalid amount value");
    }

    // Validate cluster belongs to project
    const clusterDoc = await Cluster.findById(cluster, "project");
    if (!clusterDoc) {
        throw new Error("Cluster not found");
    }
    if (clusterDoc.project.toString() !== project) {
        throw new Error("Cluster does not belong to project");
    }

    const clusterId = new Types.ObjectId(cluster);
    const projectId = new Types.ObjectId(project);
    const updatedById = new Types.ObjectId(updatedBy);

    // Create budget
    const budgetData: Partial<BudgetDoc> = {
        title,
        note: "",
        tags: tags || [],
        done: false,
        type,
        amount,
        project: projectId,
        cluster: clusterId,
        arrActual: [],
        updatedBy: updatedById,
    };

    // Use mongoose directly create and get returned document
    const budget = new Budget(budgetData);
    await budget.save();

    // Add budget ID to cluster.arrBudget
    await Cluster.findByIdAndUpdate(cluster, {
        $push: { arrBudget: (budget._id as Types.ObjectId).toString() },
    });

    // Add budget ID to project.arrBudget (if exists in project model)
    await Project.findByIdAndUpdate(project, {
        $push: { arrBudget: (budget._id as Types.ObjectId).toString() },
    });

    return { id: (budget._id as Types.ObjectId).toString() };
}