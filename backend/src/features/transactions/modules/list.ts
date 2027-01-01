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

/** Lists transactions by project with optional search and filter. Searches title, tags, assignedTo user by name/email. Filters by type. Returns array of transactions in project.arrTransaction order. */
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

    const transactions = await Transaction.find(filter).lean();

    // Fetch project to get arrTransaction order
    let arrTransaction: string[] = [];
    if (project) {
        const projectData = await Project.findById(project).select("arrTransaction").lean();
        arrTransaction = projectData?.arrTransaction || [];
    }

    // Order transactions by arrTransaction, unknown ones at the end
    const transactionsById = new Map(transactions.map((t: any) => [t._id.toString(), t]));
    const orderedTransactions = arrTransaction
        .map(id => transactionsById.get(id))
        .filter((t): t is typeof t => t !== undefined);
    
    // Add any transactions not in arrTransaction at the end
    const extraTransactions = transactions.filter((t: any) => !arrTransaction.includes(t._id.toString()));
    orderedTransactions.push(...extraTransactions);

    // Fetch project titles for all transactions
    const projectIds = [...new Set(orderedTransactions.map((t: any) => (typeof t.project === 'string' ? t.project : t.project.toString())))];
    const projects = await Project.find({ _id: { $in: projectIds } }).lean();
    const projectMap = new Map(projects.map((p) => [p._id.toString(), p.title]));

    // Fetch assigned users for all transactions
    const userIDs = [...new Set(orderedTransactions.map((t: any) => t.assignedTo).filter((id: any) => id !== null && id !== undefined))];
    const users = userIDs.length > 0 ? await User.find({ _id: { $in: userIDs } }).lean() : [];
    const userMap = new Map(users.map((u: any) => [u._id.toString(), { username: u.username, fullname: u.fullname, bankInfo: u.bankInfo || [] }]));

    // Enrich transactions with project titles and assigned user info
    const enrichedTransactions = orderedTransactions.map((t: any) => ({
        ...t,
        projectTitle: projectMap.get(t.project.toString()),
        assignedToUser: t.assignedTo ? userMap.get(t.assignedTo.toString()) || null : null,
    }));

    return enrichedTransactions;
}