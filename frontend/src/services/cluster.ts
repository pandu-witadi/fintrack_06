export interface Cluster {
    _id: string;
    title: string;
    type: 'income' | 'expense';
    project: string;
    arrBudget: string[];
    tags?: string[];
    updatedBy: string;
    createdAt: string;
    budgets?: BudgetRow[];
}

export interface BudgetRow {
    id: string;
    title: string;
    tags: string[];
    note: string;
    type: 'income' | 'expense';
    done: boolean;
    amount: number;
    arrActual: string[];
}

export interface CreateBudgetRequest {
    title: string;
    type: 'income' | 'expense';
    amount: number;
    cluster: string;
    project: string;
    tags?: string[];
    updatedBy: string;
}

export interface UpdateBudgetRequest {
    title?: string;
    note?: string;
    type?: 'income' | 'expense';
    amount?: number;
    done?: boolean;
    tags?: string[];
    updatedBy: string;
}

export interface CreateClusterRequest {
    title: string;
    type: 'income' | 'expense';
    project: string;
    arrBudget?: string[];
    tags?: string[];
    updatedBy: string;
}

export interface ReorderRequest {
    clusterIds: string[];
}

export interface ProjectUpdateRequest {
    arrCluster?: string[];
}

const trimTag = (tag: string): string => tag.trim();

const trimTags = (tags: string[] | undefined): string[] | undefined => {
    if (!tags) return tags;
    const trimmed = tags.map(trimTag).filter(t => t.length > 0);
    return trimmed;
};

export const clusterService = {
    async fetchBudgetData(projectId: string): Promise<{ project: { _id: string; code: string; title: string; arrCluster: string[] }; clusters: Cluster[] }> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/projects/${projectId}/budget-data`);
        if (!response.ok) {
            throw new Error('Failed to fetch budget data');
        }
        const data = await response.json();
        // Trim tags for all clusters and budgets
        const trimmedClusters: Cluster[] = (data.clusters as Cluster[]).map(cluster => ({
            ...cluster,
            tags: trimTags(cluster.tags),
            budgets: cluster.budgets?.map((budget: BudgetRow) => ({
                ...budget,
                tags: trimTags(budget.tags) || []
            }))
        }));
        data.clusters = trimmedClusters;
        return data;
    },

    async fetchClustersByProject(projectId: string): Promise<Cluster[]> {
        const data = await clusterService.fetchBudgetData(projectId);
        return data.clusters;
    },

    async fetchClusterById(clusterId: string): Promise<Cluster> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/clusters/${clusterId}`);
        if (!response.ok) {
            throw new Error('Failed to fetch cluster');
        }
        const data = await response.json();
        // Trim tags
        data.tags = trimTags(data.tags);
        return data;
    },

    async createCluster(request: CreateClusterRequest): Promise<Cluster> {
        // Trim tags before sending
        const requestWithTrimmedTags = {
            ...request,
            tags: trimTags(request.tags)
        };
        const response = await fetch(import.meta.env.VITE_API_URL + '/api/clusters', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestWithTrimmedTags),
        });
        if (!response.ok) {
            throw new Error('Failed to create cluster');
        }
        const data = await response.json();
        return data;
    },

    async updateCluster(id: string, request: Partial<CreateClusterRequest>): Promise<Cluster> {
        // Trim tags before sending
        const requestWithTrimmedTags = {
            ...request,
            tags: trimTags(request.tags)
        };
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/clusters/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestWithTrimmedTags),
        });
        if (!response.ok) {
            throw new Error('Failed to update cluster');
        }
        return response.json();
    },

    async deleteCluster(id: string): Promise<void> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/clusters/${id}`, {
            method: 'DELETE',
        });
        if (!response.ok) {
            throw new Error('Failed to delete cluster');
        }
    },

    async reorderClusters(projectId: string, clusterIds: string[]): Promise<void> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/projects/${projectId}/clusters/order`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ clusterIds }),
        });
        if (!response.ok) {
            throw new Error('Failed to reorder clusters');
        }
    },

    async updateProject(projectId: string, request: ProjectUpdateRequest): Promise<void> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/projects/${projectId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(request),
        });
        if (!response.ok) {
            throw new Error('Failed to update project');
        }
    },

    async createBudget(request: CreateBudgetRequest): Promise<void> {
        // Trim tags before sending
        const requestWithTrimmedTags = {
            ...request,
            tags: trimTags(request.tags)
        };
        const response = await fetch(import.meta.env.VITE_API_URL + '/api/budgets', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestWithTrimmedTags),
        });
        if (!response.ok) {
            await response.json().catch(() => ({}));
            throw new Error('Failed to create budget');
        }
    },

    async deleteBudgets(ids: string[]): Promise<void> {
        const response = await fetch(import.meta.env.VITE_API_URL + '/api/budgets', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids }),
        });
        if (!response.ok) {
            throw new Error('Failed to delete budgets');
        }
    },

    async updateBudget(id: string, request: UpdateBudgetRequest): Promise<void> {
        const requestWithTrimmedTags = {
            ...request,
            tags: trimTags(request.tags)
        };
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/budgets/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestWithTrimmedTags),
        });
        if (!response.ok) {
            throw new Error('Failed to update budget');
        }
    },
};