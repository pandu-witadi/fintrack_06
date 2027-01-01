export interface BankInfo {
    _id?: string;
    bank: string;
    accountNo: string;
    name: string;
}

export interface AssignedToUser {
    _id: string;
    username: string;
    fullname?: string;
    bankInfo: BankInfo[];
}

export interface TransactionItem {
    _id: string;
    title: string;
    tags: string[];
    type: "income" | "expense";
    amount: number;
    amountPaid: number;
    exDate: string;
    sender?: string | null;
    assignedTo: string | null;
    assignedToUser?: AssignedToUser;
    position: number;
    done: boolean;
    active: boolean;
    note: string;
    project: string;
    cluster?: string | null;
    arrActual: string[];
    createdAt: string;
}

export interface TransactionFormInput {
    title: string;
    note?: string;
    tags?: string[];
    type: "income" | "expense";
    amount: number;
    amountPaid?: number;
    project: string;
    cluster?: string;
    assignedTo?: string | null;
    bankEntryId?: string;
    exDate: string | Date;
    updatedBy: string;
}

export interface TransactionUpdateInput {
    title?: string;
    note?: string;
    tags?: string[];
    type?: "income" | "expense";
    amount?: number;
    amountPaid?: number;
    done?: boolean;
    exDate?: string | Date;
    assignedTo?: string | null;
    bankEntryId?: string | null;
    arrActual?: string[];
    updatedBy: string;
}

export const transactionService = {
    async fetchTransactions(projectId: string, search?: string, type?: string, assignedTo?: string) {
        const params = new URLSearchParams({ project: projectId });
        if (search) params.append("search", search);
        if (type) params.append("type", type);
        if (assignedTo) params.append("assignedTo", assignedTo);
        const res = await fetch(import.meta.env.VITE_API_URL + `/api/transactions?${params.toString()}`);
        return res.json();
    },

    async createTransaction(data: TransactionFormInput) {
        const res = await fetch(import.meta.env.VITE_API_URL + `/api/transactions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return res.json();
    },

    async updateTransaction(id: string, data: TransactionUpdateInput) {
        const res = await fetch(import.meta.env.VITE_API_URL + `/api/transactions/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return res.json();
    },

    async deleteTransaction(id: string) {
        const res = await fetch(import.meta.env.VITE_API_URL + `/api/transactions/${id}`, {
            method: 'DELETE',
        });
        return res.json();
    },

    async reorderTransactions(projectId: string, transactionIds: string[]) {
        const res = await fetch(import.meta.env.VITE_API_URL + `/api/projects/${projectId}/transactions/order`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ transactionIds }),
        });
        return res.json();
    },
};