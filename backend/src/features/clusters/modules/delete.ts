import mongoose from "mongoose";
import { Cluster } from "../../../models/cluster.js";
import { Project } from "../../../models/project.js";

export async function deleteClusterById(id: string) {
    if (!mongoose.isValidObjectId(id)) return false;

    const cluster = await Cluster.findById(id);
    if (!cluster) return false;

    if (cluster.arrBudget && cluster.arrBudget.length > 0) {
        return false;
    }

    await Project.findByIdAndUpdate(
        cluster.project,
        { $pull: { arrCluster: id } }
    );

    const result = await Cluster.findByIdAndDelete(id);
    return result !== null;
}