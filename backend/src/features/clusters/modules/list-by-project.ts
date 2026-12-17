import mongoose from "mongoose";
import { Cluster } from "../../../models/cluster.js";
import type { ProjectDoc } from "../../../models/project.js";

export interface BudgetCluster {
    _id: string;
    title: string;
    type: 'income' | 'expense';
    arrBudget: string[];
    project: string;
    updatedBy: string;
    createdAt: string;
}

export async function listClustersByProject(projectId: string): Promise<BudgetCluster[]> {
    if (!mongoose.isValidObjectId(projectId)) return [];

    const project = await Cluster.db.model<ProjectDoc>('Project').findById(projectId, {
        _id: 1,
        arrCluster: 1,
    }).lean();

    if (!project) return [];

    const clusters = await Cluster.find({
        _id: { $in: project.arrCluster },
        project: projectId
    }).lean();

    return clusters.map(c => ({
        _id: c._id.toString(),
        title: c.title,
        type: c.type as 'income' | 'expense',
        arrBudget: c.arrBudget.map(id => id.toString()),
        project: c.project.toString(),
        updatedBy: c.updatedBy.toString(),
        createdAt: c.createdAt.toISOString(),
    }));
}