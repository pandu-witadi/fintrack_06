import mongoose from "mongoose";
import { Project } from "../../../models/project.js";

/** Deletes a project by ID and returns the deleted document. Returns null for invalid ID or non-existent project. */
export async function deleteProjectById(id: string) {
    if (!mongoose.isValidObjectId(id)) return null;
    return Project.findByIdAndDelete(id);
}