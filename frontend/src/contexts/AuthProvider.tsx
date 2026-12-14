import { createContext, useContext, type ReactNode } from "react"
import { useAuthStore, type AuthUser } from "@/store/auth"

const AuthContext = createContext<{
    token: string | null
    user: AuthUser | null
    isAuthenticated: boolean
    login: (token: string, user: AuthUser) => void
    logout: () => void
    setToken: (token: string | null, user: AuthUser | null) => void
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