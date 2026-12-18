import mongoose from "mongoose";
import { Budget } from "../../../models/budget.js";
import { Cluster } from "../../../models/cluster.js";
import { Project } from "../../../models/project.js";
import type { BudgetDoc } from "../../../models/budget.js";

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

    // Create budget
    const budgetData: Omit<BudgetDoc, "_id" | "updatedAt" | "createdAt"> & {
        project: mongoose.Types.ObjectId;
        updatedBy: mongoose.Types.ObjectId;
    } = {
        title,
        note: "",
        tags: tags || [],
        done: false,
        type,
        amount,
        project: new mongoose.Types.ObjectId(project),
        arrActual: [],
        updatedBy: new mongoose.Types.ObjectId(updatedBy),
    };

    // Use mongoose directly create and get returned document
    const budget = new Budget({
        ...budgetData,
        cluster: new mongoose.Types.ObjectId(cluster),
    });
    await budget.save();

    // Add budget ID to cluster.arrBudget
    await Cluster.findByIdAndUpdate(cluster, {
        $push: { arrBudget: budget._id },
    });

    // Add budget ID to project.arrBudget (if exists in project model)
    await Project.findByIdAndUpdate(project, {
        $push: { arrBudget: budget._id },
    });

    return { id: budget._id.toString() };
}