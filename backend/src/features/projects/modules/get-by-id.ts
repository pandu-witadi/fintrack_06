import mongoose from "mongoose";
import { Project } from "../../../models/project.js";

/** Retrieves a project by ID as a lean document. Returns null for invalid ID or non-existent project. */
export async function getProjectById(id: string) {
    if (!mongoose.isValidObjectId(id)) return null;
    return Project.findById(id).lean();
}