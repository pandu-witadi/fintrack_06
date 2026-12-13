export interface BankInfo {
    _id?: string
    bank: string
    accountNo: string
    name: string
}

export interface DepositDetail {
    _id?: string
    sign?: "+" | "-"
    amount?: number
    note?: string
    date?: string
}

export interface Deposit {
    total?: number
    detail?: DepositDetail[]
}

export interface AddDepositRequest {
    sign: "+" | "-"
    amount: number
    note?: string
    date?: string
}

export interface UpdateDepositRequest {
    sign?: "+" | "-"
    amount?: number
    note?: string
    date?: string
}

export interface AddBankEntryRequest {
    bank: string
    accountNo: string
    name: string
}

export interface BankEntryRequest extends AddBankEntryRequest {
    _id?: string
}

export interface User {
    _id: string
    username: string
    email: string
    fullname?: string
    role: string
    type: "individual" | "corporate" | "government" | "other"
    bankInfo?: BankInfo[]
    deposit?: Deposit
    createdAt: string
}

export interface CreateUserRequest {
    username: string
    password: string
    email: string
    role: string
}

export interface CreateUserResponse {
    message: string
    user: User
}

export const userService = {
    async create_user(credentials: CreateUserRequest): Promise<CreateUserResponse> {
        const response = await fetch(import.meta.env.VITE_API_URL + "/api/users", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(credentials),
        })

        if (!response.ok) {
            throw new Error("Failed to create user")
        }

        return response.json()
    },

    async fetchUsers(): Promise<User[]> {
        const response = await fetch(import.meta.env.VITE_API_URL + "/api/users")

        if (!response.ok) {
            throw new Error("Failed to fetch users")
        }

        return response.json()
    },

    async fetchUserById(id: string): Promise<User> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/users/${id}`)

        if (!response.ok) {
            throw new Error("Failed to fetch user")
        }

        return response.json()
    },

    async updateUser(id: string, data: Partial<User>): Promise<User> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/users/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        })

        if (!response.ok) {
            throw new Error("Failed to update user")
        }

        return response.json()
    },

    async addDeposit(id: string, data: AddDepositRequest): Promise<User> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/users/${id}/deposit`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        })

        if (!response.ok) {
            throw new Error("Failed to add deposit")
        }

        return response.json()
    },

    async updateDeposit(id: string, depositId: string, data: UpdateDepositRequest): Promise<User> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/users/${id}/deposit/${depositId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        })

        if (!response.ok) {
            throw new Error("Failed to update deposit")
        }

        return response.json()
    },

    async deleteDeposit(id: string, depositId: string): Promise<User> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/users/${id}/deposit/${depositId}`, {
            method: "DELETE",
        })

        if (!response.ok) {
            throw new Error("Failed to delete deposit")
        }

        return response.json()
    },

    async addBankEntry(id: string, data: AddBankEntryRequest): Promise<User> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/users/${id}/bank-entry`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        })

        if (!response.ok) {
            throw new Error("Failed to add bank entry")
        }

        return response.json()
    },

    async updateBankEntry(id: string, bankEntryId: string, data: AddBankEntryRequest): Promise<User> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/users/${id}/bank-entry/${bankEntryId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        })

        if (!response.ok) {
            throw new Error("Failed to update bank entry")
        }

        return response.json()
    },

    async deleteBankEntry(id: string, bankEntryId: string): Promise<User> {
        const response = await fetch(import.meta.env.VITE_API_URL + `/api/users/${id}/bank-entry/${bankEntryId}`, {
            method: "DELETE",
        })

        if (!response.ok) {
            throw new Error("Failed to delete bank entry")
        }

        return response.json()
    },
}