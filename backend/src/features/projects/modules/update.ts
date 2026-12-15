import mongoose from "mongoose";
import { Project } from "../../../models/project.js";
import type { CreateProjectInput } from "./create.js";

export type UpdateProjectInput = Partial<CreateProjectInput>;

export async function updateProjectById(id: string, input: UpdateProjectInput) {
    if (!mongoose.isValidObjectId(id)) return null;
    return Project.findByIdAndUpdate(
        id,
        input,
        { new: true, runValidators: true },
    ).lean();
}