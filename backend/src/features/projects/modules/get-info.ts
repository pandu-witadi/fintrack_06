import mongoose from "mongoose";
import { Project } from "../../../models/project.js";

export type ProjectInfo = {
    _id: string;
    code: string;
    title: string;
    note: string;
    active: boolean;
    done: boolean;
    typ: "project" | "routine" | "other";
    tags: string[];
    stDate: string;
    endDate?: string;
    finance?: {
        budget: {
            income: number;
            expense: number;
        };
        actual: {
            income: number;
            expense: number;
        };
        transaction: {
            income: number;
            expense: number;
        };
    };
    updatedBy: string;
    createdAt: string;
    lastAccess: string;
};

export async function getProjectInfoById(id: string): Promise<ProjectInfo | null> {
    if (!mongoose.isValidObjectId(id)) return null;
    return Project.findById(id)
        .select('_id code title note active done typ tags stDate endDate finance updatedBy createdAt lastAccess')
        .lean<ProjectInfo>();
}