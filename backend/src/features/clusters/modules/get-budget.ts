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

export interface BudgetData {
    project: {
        _id: string;
        code: string;
        title: string;
        arrCluster: string[];
    };
    clusters: BudgetCluster[];
}

export async function getBudgetDataByProjectId(projectId: string): Promise<BudgetData | null> {
    if (!mongoose.isValidObjectId(projectId)) return null;

    const project = await Cluster.db.model<ProjectDoc>('Project').findById(projectId, {
        _id: 1,
        code: 1,
        title: 1,
        arrCluster: 1,
    }).lean();

    if (!project) return null;

    const clusters = await Cluster.find({
        _id: { $in: project.arrCluster },
        project: projectId
    }).lean();

    // Sort clusters by project.arrCluster order
    const sortedClusters: any[] = [];
    const clusterIds: string[] = project.arrCluster.map((id: any) => id.toString());
    for (const id of clusterIds) {
        const cluster = clusters.find(c => c._id.toString() === id);
        if (cluster) {
            sortedClusters.push(cluster);
        }
    }

    return {
        project: {
            _id: project._id.toString(),
            code: project.code,
            title: project.title,
            arrCluster: project.arrCluster.map(id => id.toString()),
        },
        clusters: sortedClusters.map(c => ({
            _id: c._id.toString(),
            title: c.title,
            type: c.type as 'income' | 'expense',
            arrBudget: c.arrBudget.map((id: any) => id.toString()),
            project: c.project.toString(),
            updatedBy: c.updatedBy.toString(),
            createdAt: c.createdAt.toISOString(),
        })),
    };
}