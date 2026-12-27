import { create } from "zustand"

const AUTH_TOKEN_KEY = "token"

export interface AuthUser {
    _id: string
    username: string
    role: string
    lastAccess: string
}

interface AuthState {
    token: string | null
    user: AuthUser | null
    isAuthenticated: boolean
}

interface AuthActions {
    login: (token: string, user: AuthUser) => void
    logout: () => void
    setToken: (token: string | null, user: AuthUser | null) => void
}

const storedUser = localStorage.getItem("user")
// Auth store: Zustand store for managing authentication state (token, user, login/logout).
export const useAuthStore = create<AuthState & AuthActions>((set) => ({
    token: localStorage.getItem(AUTH_TOKEN_KEY),
    user: storedUser ? JSON.parse(storedUser) : null,
    isAuthenticated: !!localStorage.getItem(AUTH_TOKEN_KEY),
    // Login: Saves token and user to localStorage and updates Zustand state.
    login: (token: string, user: AuthUser) => {
        localStorage.setItem(AUTH_TOKEN_KEY, token)
        localStorage.setItem("user", JSON.stringify(user))
        set({ token, user, isAuthenticated: true })
    },
    // Logout: Removes token and user from localStorage and clears Zustand state.
    logout: () => {
        localStorage.removeItem(AUTH_TOKEN_KEY)
        localStorage.removeItem("user")
        set({ token: null, user: null, isAuthenticated: false })
    },
    // Set token: Saves or removes token from localStorage and updates Zustand state based on token presence.
    setToken: (token: string | null, user: AuthUser | null) => {
        if (token) {
            localStorage.setItem(AUTH_TOKEN_KEY, token)
        } else {
            localStorage.removeItem(AUTH_TOKEN_KEY)
        }
        set({ token, user, isAuthenticated: !!token })
    },
}))