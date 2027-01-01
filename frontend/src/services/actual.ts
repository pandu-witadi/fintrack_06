export interface TransactionInfo {
    id: string;
    title: string;
    amount: number;
    project: {
        id: string;
        title: string;
    };
}

export interface ActualItem {
    _id: string;
    title: string;
    note?: string;
    amount: number;
    exDate: string;
    budget: string;
    cluster?: string | null;
    project: string;
    done: boolean;
    type: 'income' | 'expense';
    tags: string[];
    assignedTo?: string | null;
    budgetTitle?: string;
    transaction?: TransactionInfo | null;
    transactionType?: 'income' | 'expense' | null;
}

export const actualService = {
    // Update actual: Sends PATCH request to update an existing actual item with provided data.
    async updateActual(actualId: string, data: any): Promise<void> {
        try {
            const response = await fetch(import.meta.env.VITE_API_URL + `/api/actuals/${actualId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            if (!response.ok) {
                throw new Error('Failed to update actual');
            }
        } catch (error) {
            console.error('Failed to update actual:', error);
            throw error;
        }
    },

    // Delete actual: Sends DELETE request to remove an actual item by ID.
    async deleteActual(actualId: string): Promise<void> {
        try {
            const response = await fetch(import.meta.env.VITE_API_URL + `/api/actuals/${actualId}`, {
                method: 'DELETE',
            });
            if (!response.ok) {
                throw new Error('Failed to delete actual');
            }
        } catch (error) {
            console.error('Failed to delete actual:', error);
            throw error;
        }
    },

    // Fetch actuals by project: Retrieves all actuals from API and filters to return only those belonging to the specified project.
    async fetchActualsByProject(projectId: string): Promise<ActualItem[]> {
        try {
            const response = await fetch(import.meta.env.VITE_API_URL + `/api/actuals`);
            if (!response.ok) {
                throw new Error('Failed to fetch actuals');
            }
            const allActuals = await response.json();

            // Filter by project
            const projectActuals = (allActuals as any[])
                .filter(a => a.project === projectId)
                .map(a => ({
                    ...a,
                    title: a.title,
                    note: a.note,
                    amount: a.amount,
                    exDate: a.exDate,
                    budget: a.budget,
                    cluster: a.cluster,
                    project: a.project,
                    done: a.done,
                    type: a.type,
                    tags: a.tags || [],
                    assignedTo: a.assignedTo || null,
                }));

            return projectActuals;
        } catch (error) {
            console.error('Failed to fetch actuals:', error);
            return [];
        }
    },

    // Fetch actuals with budget titles: Parallel-fetches actuals, clusters, and transactions. Builds budget and transaction lookup maps, returns actuals enriched with budget titles and transaction/project titles.
    async fetchActualsWithBudget(projectId: string): Promise<ActualItem[]> {
        try {
            const [actualsRes, clustersRes, transactionsRes] = await Promise.all([
                fetch(import.meta.env.VITE_API_URL + `/api/actuals`),
                fetch(import.meta.env.VITE_API_URL + `/api/projects/${projectId}/clusters`),
                fetch(import.meta.env.VITE_API_URL + `/api/transactions`)
            ]);

            if (!actualsRes.ok || !clustersRes.ok || !transactionsRes.ok) {
                throw new Error('Failed to fetch data');
            }

            const allActuals = await actualsRes.json();
            const clusters = await clustersRes.json();
            const transactions = await transactionsRes.json();

            // Build budget lookup map
            const budgetMap = new Map();

            clusters.forEach((cluster: any) => {
                if (cluster.budgets) {
                    cluster.budgets.forEach((budget: any) => {
                        budgetMap.set(budget.id, budget.title);
                    });
                }
            });

            // Build transaction lookup map with project titles
            const transactionMap = new Map();
            transactions.forEach((txn: any) => {
                transactionMap.set(txn._id, {
                    id: txn._id,
                    title: txn.title,
                    amount: txn.amount,
                    project: {
                        id: txn.project,
                        title: txn.projectTitle || ''
                    }
                });
            });

            // Map actuals with budget and transaction titles
            const projectActuals = (allActuals as any[])
                .filter((a: any) => a.project === projectId)
                .map((actual: any) => ({
                    ...actual,
                    title: actual.title,
                    note: actual.note,
                    amount: actual.amount,
                    exDate: actual.exDate,
                    budget: actual.budget,
                    cluster: actual.cluster,
                    project: actual.project,
                    done: actual.done,
                    type: actual.type,
                    tags: actual.tags || [],
                    assignedTo: actual.assignedTo || null,
                    budgetTitle: budgetMap.get(actual.budget) || '',
                    transaction: actual.transaction && transactionMap.has(actual.transaction)
                        ? transactionMap.get(actual.transaction)
                        : null,
                    transactionType: actual.transaction ? (actual as any).transactionType : null,
                }));

            return projectActuals;
        } catch (error) {
            console.error('Failed to fetch actuals with budget:', error);
            return [];
        }
    },

    // Update actual order: Sends PATCH request to update the project's arrActual order.
    async updateActualOrder(projectId: string, order: string[]): Promise<void> {
        try {
            const response = await fetch(import.meta.env.VITE_API_URL + `/api/projects/${projectId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ arrActual: order }),
            });
            if (!response.ok) {
                throw new Error('Failed to update order');
            }
        } catch (error) {
            console.error('Failed to save order:', error);
        }
    },

    // Clone budgets to actual: Sends POST request to batch-create actual items from selected budgets.
    async cloneBudgetsToActual(budgetIds: string[], projectId: string, updatedBy: string): Promise<void> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/actuals/batch`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ budgetIds, project: projectId, updatedBy }),
        });
        if (!response.ok) {
            throw new Error('Failed to clone budgets to actual');
        }
    },

    // Register actual from budget: Sends POST request to create an actual item from a single budget.
    async registerActual(budgetId: string, projectId: string, updatedBy: string, assignedTo?: string | null): Promise<void> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/actuals/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ budgetId, project: projectId, updatedBy, assignedTo }),
        });
        if (!response.ok) {
            throw new Error('Failed to register actual');
        }
    },

    // Fetch actuals by transaction: Retrieves all actuals connected to a specific transaction.
    async fetchActualsByTransaction(transactionId: string): Promise<ActualItem[]> {
        try {
            const response = await fetch(import.meta.env.VITE_API_URL + `/api/actuals/transaction/${transactionId}`);
            if (!response.ok) {
                throw new Error('Failed to fetch actuals by transaction');
            }
            const data = await response.json();
            return data as ActualItem[];
        } catch (error) {
            console.error('Failed to fetch actuals by transaction:', error);
            return [];
        }
    },
};