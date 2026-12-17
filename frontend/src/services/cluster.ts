export interface Cluster {
    _id: string;
    title: string;
    type: 'income' | 'expense';
    project: string;
    arrBudget: string[];
    tags?: string[];
    updatedBy: string;
    createdAt: string;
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

export const clusterService = {
    async fetchBudgetData(projectId: string): Promise<{ project: { _id: string; code: string; title: string; arrCluster: string[] }; clusters: Cluster[] }> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/projects/${projectId}/budget-data`);
        if (!response.ok) {
            throw new Error('Failed to fetch budget data');
        }
        return response.json();
    },

    async fetchClustersByProject(projectId: string): Promise<Cluster[]> {
        const data = await clusterService.fetchBudgetData(projectId);
        return data.clusters;
    },

    async createCluster(request: CreateClusterRequest): Promise<Cluster> {
        console.log('[FRONTEND CREATE CLUSTER]');
        console.log('Request:', request);
        console.log('Request.project:', request.project);
        console.log('Request.project type:', typeof request.project);
        const response = await fetch(import.meta.env.VITE_API_URL + '/api/clusters', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(request),
        });
        console.log('Response status:', response.status);
        if (!response.ok) {
            throw new Error('Failed to create cluster');
        }
        const data = await response.json();
        console.log('Response data:', data);
        return data;
    },

    async updateCluster(id: string, request: Partial<CreateClusterRequest>): Promise<Cluster> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/clusters/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(request),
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
};