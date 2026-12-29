import mongoose from "mongoose";
import { Transaction } from "../../../models/transaction.js";
import { User } from "../../../models/user.js";
import { Project } from "../../../models/project.js";

export interface ListTransactionsQuery {
    project?: string;
    search?: string;
    type?: "income" | "expense";
    assignedTo?: string;
}

/** Lists transactions by project with optional search and filter. Searches title, tags, assignedTo user by name/email. Filters by type. Returns array of transactions. */
export async function listTransactions(query: ListTransactionsQuery) {
    const { project, search, type, assignedTo } = query;

    const filter: Record<string, unknown> = {};

    if (project) {
        if (!mongoose.isValidObjectId(project)) {
            throw new Error("Invalid project ID");
        }
        filter.project = project;
    }

    // Filter by type
    if (type) {
        filter.type = type;
    }

    // Search across title, tags, and assignedTo user
    if (search) {
        const searchRegex = new RegExp(search, "i");

        // Find users matching the search string for assignedTo search
        const matchingUsers = await User.find({
            $or: [
                { username: searchRegex },
                { email: searchRegex },
            ],
        }).lean();

        const userIds = matchingUsers.map(u => u._id.toString());

        filter.$or = [
            { title: searchRegex },
            { tags: { $in: [searchRegex] } },
            { assignedTo: { $in: userIds } },
        ];
    }

    // Filter by assignedTo (no search)
    if (search === undefined && assignedTo && mongoose.isValidObjectId(assignedTo)) {
        filter.assignedTo = new mongoose.Types.ObjectId(assignedTo);
    }

    const transactions = await Transaction.find(filter)
        .sort({ position: 1, createdAt: -1 })
        .lean();

    // Fetch project titles for all transactions
    const projectIds = [...new Set(transactions.map((t: any) => (typeof t.project === 'string' ? t.project : t.project.toString())))];
    const projects = await Project.find({ _id: { $in: projectIds } }).lean();
    const projectMap = new Map(projects.map((p) => [p._id.toString(), p.title]));

    // Enrich transactions with project titles
    const enrichedTransactions = transactions.map((t: any) => ({
        ...t,
        projectTitle: projectMap.get(t.project.toString()),
    }));

    return enrichedTransactions;
}