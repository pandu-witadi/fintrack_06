import mongoose from "mongoose";
import { Cluster } from "../../../models/cluster.js";

export async function getClusterById(clusterId: string) {
    if (!mongoose.isValidObjectId(clusterId)) {
        throw new Error("Invalid cluster ID");
    }
    const cluster = await Cluster.findById(clusterId).lean();
    if (!cluster) {
        throw new Error("Cluster not found");
    }
    return cluster;
}