export interface Project {
    _id: string
    code: string
    title: string
    note: string
    active: boolean
    done: boolean
    typ: "project" | "routine" | "other"
    tags: string[]
    stDate: string
    endDate?: string
    arrHeader: string[]
    arrBudget: string[]
    arrActual: string[]
    arrTransaction: string[]
    arrPicture?: string[]
    arrCluster: string[]
    finance?: {
        budget: {
            income: number
            expense: number
        }
        actual: {
            income: number
            expense: number
        }
        transaction: {
            income: number
            expense: number
        }
    }
    updatedBy: string
    createdAt: string
    lastAccess: string
}

export interface CreateProjectRequest {
    code: string
    title: string
    note?: string
    active?: boolean
    done?: boolean
    typ?: "project" | "routine" | "other"
    tags?: string[]
    stDate?: string
    endDate?: string
    arrHeader?: string[]
    arrBudget?: string[]
    arrActual?: string[]
    arrTransaction?: string[]
    arrPicture?: string[]
    finance?: {
        budget: {
            income: number
            expense: number
        }
        actual: {
            income: number
            expense: number
        }
        transaction: {
            income: number
            expense: number
        }
    }
    updatedBy?: string
}

export interface UpdateProjectRequest extends Partial<CreateProjectRequest> {}

export const projectService = {
    async create_project(credentials: CreateProjectRequest): Promise<Project> {
        const response = await fetch(import.meta.env.VITE_API_URL + "/api/projects", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(credentials),
        })

        if (!response.ok) {
            throw new Error("Failed to create project")
        }

        return response.json()
    },

    async fetchProjects(): Promise<Project[]> {
        const response = await fetch(import.meta.env.VITE_API_URL + "/api/projects")

        if (!response.ok) {
            throw new Error("Failed to fetch projects")
        }

        return response.json()
    },

    async fetchProjectById(id: string): Promise<Project> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/projects/${id}`)

        if (!response.ok) {
            throw new Error("Failed to fetch project")
        }

        return response.json()
    },

    async updateProject(id: string, data: UpdateProjectRequest): Promise<Project> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/projects/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        })

        if (!response.ok) {
            throw new Error("Failed to update project")
        }

        return response.json()
    },

    async deleteProject(id: string): Promise<void> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/projects/${id}`, {
            method: "DELETE",
        })

        if (!response.ok) {
            throw new Error("Failed to delete project")
        }
    },
}