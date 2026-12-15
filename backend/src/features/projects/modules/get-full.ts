import mongoose from "mongoose";
import { Project } from "../../../models/project.js";
import type { ProjectDoc } from "../../../models/project.js";

export type ProjectWithDetails = ProjectDoc & {
    arrHeader: string[];
    arrBudget: string[];
    arrActual: string[];
    arrTransaction: string[];
};

export async function getProjectFullById(id: string) {
    if (!mongoose.isValidObjectId(id)) return null;
    return Project.findById(id).lean<ProjectWithDetails>();
}