import mongoose, { Types } from "mongoose";
import { Cluster } from "../../../models/cluster.js";
import type { CreateClusterInput } from "./create.js";

export type UpdateClusterInput = Partial<CreateClusterInput>;

export async function updateClusterById(id: string, input: UpdateClusterInput) {
    if (!mongoose.isValidObjectId(id)) return null;
    
    // Convert arrBudget string IDs to ObjectIds if provided
    const updateData: any = { ...input };
    if (updateData.arrBudget && Array.isArray(updateData.arrBudget)) {
        updateData.arrBudget = updateData.arrBudget.map((id: string) => new mongoose.Types.ObjectId(id));
    }
    
    return Cluster.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true },
    ).lean();
}