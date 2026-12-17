import mongoose from "mongoose";
import { Cluster } from "../../../models/cluster.js";
import type { CreateClusterInput } from "./create.js";

export type UpdateClusterInput = Partial<CreateClusterInput>;

export async function updateClusterById(id: string, input: UpdateClusterInput) {
    if (!mongoose.isValidObjectId(id)) return null;
    return Cluster.findByIdAndUpdate(
        id,
        input,
        { new: true, runValidators: true },
    ).lean();
}