import mongoose from "mongoose";
import { Project } from "../../../models/project.js";
import { User } from "../../../models/user.js";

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
    updatedByUsername: string;
    lastAccess: string;
};

export async function getProjectInfoById(id: string): Promise<ProjectInfo | null> {
    if (!mongoose.isValidObjectId(id)) return null;
    const project = await Project.findById(id)
        .select('_id code title note active done typ tags stDate endDate finance updatedBy lastAccess')
        .lean();
    
    if (!project) return null;

    const updatedByUser = await User.findById(project.updatedBy).select('username').lean();
    
    return {
        _id: project._id,
        code: project.code,
        title: project.title,
        note: project.note,
        active: project.active,
        done: project.done,
        typ: project.typ,
        tags: project.tags,
        stDate: project.stDate,
        endDate: project.endDate,
        finance: project.finance,
        updatedBy: project.updatedBy,
        updatedByUsername: updatedByUser?.username || "Unknown",
        lastAccess: project.lastAccess,
    } as ProjectInfo;
}