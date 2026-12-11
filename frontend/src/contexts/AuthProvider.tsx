import { createContext, useContext, type ReactNode } from "react"
import { useAuthStore } from "@/store/auth"

const AuthContext = createContext<{
    token: string | null
    user: { _id: string; username: string; role: string } | null
    isAuthenticated: boolean
    login: (token: string, user: { _id: string; username: string; role: string }) => void
    logout: () => void
    setToken: (token: string | null, user: { _id: string; username: string; role: string } | null) => void
} | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
    const { token, user, isAuthenticated, login, logout, setToken } = useAuthStore()

    return (
        <AuthContext.Provider value={{ token, user, isAuthenticated, login, logout, setToken }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider")
    }
    return context
}