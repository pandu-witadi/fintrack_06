import mongoose from "mongoose";
import { Project } from "../../../models/project.js";

export async function deleteProjectById(id: string) {
    if (!mongoose.isValidObjectId(id)) return null;
    return Project.findByIdAndDelete(id);
}