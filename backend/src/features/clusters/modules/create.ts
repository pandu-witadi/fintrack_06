import mongoose, { Types } from "mongoose";
import { Cluster } from "../../../models/cluster.js";
import { Project } from "../../../models/project.js";

export interface CreateClusterInput {
    title: string;
    type: 'income' | 'expense';
    project: string;
    arrBudget?: string[];
    tags?: string[];
    updatedBy: string;
}

/** Creates a new cluster within a project. Saves cluster and adds its ID to project.arrCluster array. */
export async function createCluster(input: CreateClusterInput) {
    // First, find the project to see its current arrCluster
    const projectBefore = await Project.findById(input.project);

    const cluster = new Cluster(input);
    await cluster.save();

    // Add cluster to project's arrCluster array
    const updatedProject = await Project.findByIdAndUpdate(
        input.project,
        { $push: { arrCluster: cluster._id } },
        { runValidators: true, new: true }
    );

    return cluster;
}