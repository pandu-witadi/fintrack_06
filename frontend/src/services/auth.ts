import { useAuthStore } from "@/store/auth"

export interface LoginRequest {
    email: string
    password: string
}

export interface LoginResponse {
    token: string
    user: {
        _id: string
        username: string
        role: string
        lastAccess: string
    }
}

export const authService = {
    async login(credentials: LoginRequest): Promise<LoginResponse> {
        const response = await fetch(import.meta.env.VITE_API_URL + "/api/users/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(credentials),
        })

        if (!response.ok) {
            throw new Error("Login failed")
        }

        return response.json()
    },

    logout(): void {
        useAuthStore.getState().logout()
    },

    isAuthenticated(): boolean {
        return useAuthStore.getState().isAuthenticated
    },
}