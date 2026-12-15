import mongoose from "mongoose";
import { Project } from "../../../models/project.js";

export async function getProjectById(id: string) {
    if (!mongoose.isValidObjectId(id)) return null;
    return Project.findById(id).lean();
}