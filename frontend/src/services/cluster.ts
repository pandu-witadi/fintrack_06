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
    actuals?: { id: string; title: string; amount: number; exDate: string; assignedTo?: string | null }[];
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
// Trim tags utility: Trims whitespace from each tag and filters empty strings.
const trimTags = (tags: string[] | undefined): string[] | undefined => {
    if (!tags) return tags;
    const trimmed = tags.map(trimTag).filter(t => t.length > 0);
    return trimmed;
};

// clusterService: Service layer for managing clusters and budgets with API integration.
export const clusterService = {
    // Fetch budget data: Parallel-fetches budget and actual data, groups actuals by budget, returns trimmed clusters with actuals.
    async fetchBudgetData(projectId: string): Promise<{ project: { _id: string; code: string; title: string; arrCluster: string[] }; clusters: Cluster[] }> {
        const [budgetData, actualsData] = await Promise.all([
            fetch(import.meta.env.VITE_API_URL + `/api/projects/${projectId}/budget-data`),
            fetch(import.meta.env.VITE_API_URL + `/api/actuals`)
        ]);
        
        if (!budgetData.ok) {
            throw new Error('Failed to fetch budget data');
        }
        if (!actualsData.ok) {
            throw new Error('Failed to fetch actuals');
        }
        
        const budgetResult = await budgetData.json();
        const actuals = await actualsData.json();
        
        // Group actuals by budget ID
        const actualsByBudget: { [budgetId: string]: { id: string; title: string; amount: number; exDate: string; assignedTo?: string | null }[] } = {};
        (actuals as { _id: string; title: string; amount: number; exDate: string; project: string; budget: string; assignedTo?: string | null }[])
            .filter(a => a.project === projectId && a.budget)
            .forEach(a => {
                if (!actualsByBudget[a.budget]) {
                    actualsByBudget[a.budget] = [];
                }
                actualsByBudget[a.budget].push({
                    id: a._id,
                    title: a.title,
                    amount: a.amount,
                    exDate: a.exDate,
                    assignedTo: a.assignedTo || null
                });
            });
        
        // Trim tags and add actuals to budgets
        const trimmedClusters: Cluster[] = (budgetResult.clusters as Cluster[]).map(cluster => ({
            ...cluster,
            tags: trimTags(cluster.tags),
            budgets: cluster.budgets?.map((budget: BudgetRow) => ({
                ...budget,
                tags: trimTags(budget.tags) || [],
                actuals: actualsByBudget[budget.id] || []
            }))
        }));
        
        budgetResult.clusters = trimmedClusters;
        return budgetResult;
    },

    // Fetch actuals by project: Retrieves all actuals from API and filters by project on client side, mapping to simplified format.
    async fetchActualsByProject(projectId: string): Promise<{ id: string; title: string; amount: number; exDate: string; budget: string }[]> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/actuals`);
        if (!response.ok) {
            throw new Error('Failed to fetch actuals');
        }
        const data = await response.json();
        // Filter actuals by project on client side
        const actuals = (data as { _id: string; title: string; amount: number; exDate: string; project: string; budget: string }[])
            .filter(a => a.project === projectId && a.budget)
            .map(a => ({
                id: a._id,
                title: a.title,
                amount: a.amount,
                exDate: a.exDate,
                budget: a.budget
            }));
        return actuals;
    },

    // Fetch clusters by project: Returns clusters portion of budget data for the project.
    async fetchClustersByProject(projectId: string): Promise<Cluster[]> {
        const data = await clusterService.fetchBudgetData(projectId);
        return data.clusters;
    },

    // Fetch cluster by ID: Retrieves a single cluster by ID and trims its tags.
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

    // Create cluster: Sends POST request with trimmed tags to create a new cluster.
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

    // Update cluster: Sends PATCH request with trimmed tags to update an existing cluster.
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

    // Delete cluster: Sends DELETE request to remove a cluster by ID.
    async deleteCluster(id: string): Promise<void> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/clusters/${id}`, {
            method: 'DELETE',
        });
        if (!response.ok) {
            throw new Error('Failed to delete cluster');
        }
    },

    // Reorder clusters: Sends PATCH request to update the cluster order on the project.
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

    // Update project: Sends PATCH request to update project metadata (e.g., arrCluster array).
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

    // Create budget: Sends POST request with trimmed tags to create a new budget item.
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

    // Delete budgets: Sends DELETE request with array of budget IDs to remove multiple budgets.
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

    // Update budget: Sends PATCH request with trimmed tags to update an existing budget.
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