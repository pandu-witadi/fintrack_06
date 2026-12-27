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
    lastAccess: string;
};

/** Retrieves simplified project info for display (excludes arr arrays). Formats dates to YYYY-MM-DD. Returns null for invalid ID or non-existent project. */
export async function getProjectInfoById(id: string): Promise<ProjectInfo | null> {
    if (!mongoose.isValidObjectId(id)) return null;
    const project = await Project.findById(id)
        .select('_id code title note active done typ tags stDate endDate finance updatedBy lastAccess')
        .lean<ProjectInfo>();
    
    if (!project) return null;

    const updatedByUser = await User.findById(project.updatedBy).select('username').lean();
    
    // Format dates to YYYY-MM-DD string format for frontend
    const formatDate = (date: Date | string | undefined): string | undefined => {
        if (!date) return undefined;
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };
    
    return {
        _id: project._id,
        code: project.code,
        title: project.title,
        note: project.note,
        active: project.active,
        done: project.done,
        typ: project.typ,
        tags: project.tags,
        stDate: formatDate(project.stDate) || "",
        endDate: formatDate(project.endDate),
        finance: project.finance,
        updatedBy: project.updatedBy,
        lastAccess: formatDate(project.lastAccess) || "",
    };
}