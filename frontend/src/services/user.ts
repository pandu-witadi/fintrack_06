export interface User {
    _id: string
    username: string
    email: string
    role: string
    deposit: { total: number }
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
        const response = await fetch(import.meta.env.VITE_API_URL + "/users", {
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
        const response = await fetch(import.meta.env.VITE_API_URL + "/users")

        if (!response.ok) {
            throw new Error("Failed to fetch users")
        }

        return response.json()
    },
}