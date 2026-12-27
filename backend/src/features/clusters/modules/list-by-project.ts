import mongoose from "mongoose";
import { Cluster } from "../../../models/cluster.js";
import type { ProjectDoc } from "../../../models/project.js";

export interface BudgetCluster {
    _id: string;
    title: string;
    type: 'income' | 'expense';
    arrBudget: string[];
    project: string;
    tags: string[];
    updatedBy: string;
    createdAt: string;
}

/** Lists clusters for a project by project ID, sorted by project.arrCluster order. Returns cluster data with budget IDs. Returns empty array for invalid ID or no clusters. */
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

    // Sort clusters according to project.arrCluster order
    const sortedClusters: any[] = [];
    const clusterIds: string[] = project.arrCluster.map((id: any) => id.toString());
    for (const id of clusterIds) {
        const cluster = clusters.find(c => c._id.toString() === id.toString());
        if (cluster) {
            sortedClusters.push(cluster);
        }
    }

    return sortedClusters.map(c => ({
        _id: c._id.toString(),
        title: c.title,
        type: c.type as 'income' | 'expense',
        arrBudget: c.arrBudget.map((id: any) => id.toString()),
        project: c.project.toString(),
        tags: c.tags || [],
        updatedBy: c.updatedBy.toString(),
        createdAt: c.createdAt.toISOString(),
    }));
}