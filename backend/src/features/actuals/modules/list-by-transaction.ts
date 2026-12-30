import mongoose from "mongoose";
import { Actual } from "../../../models/actual.js";

export interface ListActualsByTransactionQuery {
    transaction: string;
}

/** Lists actuals by transaction ID. Returns array of actuals with project and budget titles. */
export async function listActualsByTransaction(query: ListActualsByTransactionQuery) {
    const { transaction } = query;

    if (!mongoose.isValidObjectId(transaction)) {
        throw new Error("Invalid transaction ID");
    }

    const actuals = await Actual.find({ transaction: new mongoose.Types.ObjectId(transaction) })
        .lean();

    // Fetch project titles
    const projectIds = [...new Set(actuals.map((a: any) => (typeof a.project === 'string' ? a.project : a.project.toString())))];
    const projects = await (await import("../../../models/project.js")).Project.find({ _id: { $in: projectIds } }).lean();
    const projectMap = new Map(projects.map((p) => [p._id.toString(), p.title]));

    // Fetch budget titles from clusters
    const budgetIds = [...new Set(actuals.map((a: any) => (typeof a.budget === 'string' ? a.budget : a.budget.toString())))];
    const clusters = await (await import("../../../models/cluster.js")).Cluster.find({ budgets: { $in: budgetIds } }).lean();
    
    const budgetMap = new Map();
    clusters.forEach((cluster: any) => {
        if (cluster.budgets) {
            cluster.budgets.forEach((budget: any) => {
                if (budget.id && budget.title) {
                    budgetMap.set(budget.id, budget.title);
                }
            });
        }
    });

    // Enrich actuals with titles
    const enrichedActuals = actuals.map((a: any) => ({
        _id: a._id,
        title: a.title,
        amount: a.amount,
        project: {
            id: a.project.toString(),
            title: projectMap.get(a.project.toString()) || ''
        },
        budget: a.budget,
        budgetTitle: budgetMap.get(a.budget) || '',
        type: a.type,
        exDate: a.exDate
    }));

    return enrichedActuals;
}