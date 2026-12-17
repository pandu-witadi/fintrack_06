import mongoose from "mongoose";
import { Project } from "../../../models/project.js";
import { Cluster } from "../../../models/cluster.js";

export async function reorderClusters(projectId: string, clusterIds: string[]) {
    if (!mongoose.isValidObjectId(projectId)) return null;

    // Validate all cluster IDs exist and belong to this project
    const clusters = await Cluster.find({
        _id: { $in: clusterIds },
        project: projectId
    }).lean();

    if (clusters.length !== clusterIds.length) {
        throw new Error("Some clusters do not belong to this project");
    }

    // Update project with new cluster order
    const project = await Project.findByIdAndUpdate(
        projectId,
        { arrCluster: clusterIds },
        { new: true }
    ).lean();

    return project;
}