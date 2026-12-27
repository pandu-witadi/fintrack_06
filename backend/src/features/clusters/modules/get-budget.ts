import mongoose, { Types } from "mongoose";
import { Cluster } from "../../../models/cluster.js";
import { Budget } from "../../../models/budget.js";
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

/** Fetches budget data for a project including all clusters, budgets, and their associated actuals. Returns project info and clusters with budgets array populated. Returns null for invalid project ID. */
export async function getBudgetDataByProjectId(projectId: string): Promise<BudgetData | null> {
    if (!mongoose.isValidObjectId(projectId)) return null;

    const projectIdObj = new Types.ObjectId(projectId);

    const project = await Cluster.db.model<ProjectDoc>('Project').findById(projectId, {
        _id: 1,
        code: 1,
        title: 1,
        arrCluster: 1,
    }).lean();

    if (!project) return null;

    const clusters = await Cluster.find({
        _id: { $in: project.arrCluster },
        project: projectIdObj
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

    // Get all budget IDs from all clusters
    const allBudgetIds = sortedClusters.flatMap(c => c.arrBudget.map((id: any) => id.toString()));

    // Fetch budgets and group by cluster
    let budgets: any[] = [];
    if (allBudgetIds.length > 0) {
        budgets = await Budget.find({
            _id: { $in: allBudgetIds }
        }).lean();

        // Check if any budgets are missing
        const fetchedIds = budgets.map(b => b._id.toString());
        const missingIds = allBudgetIds.filter(id => !fetchedIds.includes(id));
        if (missingIds.length > 0) {
            console.warn("Missing budgets:", missingIds);
        }
    }

    const budgetsByCluster: Record<string, any[]> = {};
    for (const budget of budgets) {
        const clusterId = budget.cluster.toString();
        if (!budgetsByCluster[clusterId]) {
            budgetsByCluster[clusterId] = [];
        }
        budgetsByCluster[clusterId].push(budget);
    }

    const result = {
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
            budgets: c.arrBudget.map((budgetId: any) => {
                const budget = budgets.find(b => b._id.toString() === budgetId.toString());
                if (!budget) return null;
                return {
                    id: budget._id.toString(),
                    title: budget.title,
                    note: budget.note || "",
                    tags: budget.tags || [],
                    type: budget.type as 'income' | 'expense',
                    done: budget.done || false,
                    amount: budget.amount || 0,
                    arrActual: budget.arrActual.map((id: any) => id.toString()),
                };
            }).filter((b: any) => b !== null),
        })),
    };

    return result;
}