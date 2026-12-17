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
    console.log('');
    console.log('=== GET BUDGET DEBUG ===');
    console.log('Project ID:', projectId);
    
    if (!mongoose.isValidObjectId(projectId)) return null;

    const project = await Cluster.db.model<ProjectDoc>('Project').findById(projectId, {
        _id: 1,
        code: 1,
        title: 1,
        arrCluster: 1,
    }).lean();

    console.log('Project found:', project !== null);
    if (project) {
        console.log('Project.arrCluster (raw):', project.arrCluster);
        console.log('Project.arrCluster (as strings):', project.arrCluster.map(String));
    }
    
    if (!project) return null;

    const clusters = await Cluster.find({
        _id: { $in: project.arrCluster },
        project: projectId
    }).lean();

    console.log('Clusters found:', clusters.length);
    console.log('=== END GET BUDGET DEBUG ===');
    console.log('');

    return {
        project: {
            _id: project._id.toString(),
            code: project.code,
            title: project.title,
            arrCluster: project.arrCluster.map(id => id.toString()),
        },
        clusters: clusters.map(c => ({
            _id: c._id.toString(),
            title: c.title,
            type: c.type as 'income' | 'expense',
            arrBudget: c.arrBudget.map(id => id.toString()),
            project: c.project.toString(),
            updatedBy: c.updatedBy.toString(),
            createdAt: c.createdAt.toISOString(),
        })),
    };
}