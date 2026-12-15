import { Project, type ProjectDoc } from "../../../models/project.js";

export interface CreateProjectInput {
    code: string;
    title: string;
    note?: string;
    active?: boolean;
    done?: boolean;
    typ?: ProjectDoc["typ"];
    tags?: string[];
    stDate?: Date;
    endDate?: Date;
    arrHeader?: string[];
    arrBudget?: string[];
    arrActual?: string[];
    arrTransaction?: string[];
    arrPicture?: string[];
    finance?: ProjectDoc["finance"];
    updatedBy: string;
}

export async function createProject(input: CreateProjectInput) {
    const project = new Project(input);
    await project.save();
    return project;
}