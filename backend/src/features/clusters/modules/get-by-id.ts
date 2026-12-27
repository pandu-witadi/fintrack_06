import mongoose from "mongoose";
import { Cluster } from "../../../models/cluster.js";

/** Retrieves a single cluster by ID and returns it as a lean document. Throws error for invalid ID or if cluster not found. */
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