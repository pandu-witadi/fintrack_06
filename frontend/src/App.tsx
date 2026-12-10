import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { Login } from "./pages/Login"
import { Welcome } from "./pages/Welcome"
import { useAuthStore } from "./store/auth"

export function App() {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/login"
                    element={isAuthenticated ? <Navigate to="/welcome" replace /> : <Login />}
                />
                <Route
                    path="/welcome"
                    element={isAuthenticated ? <Welcome /> : <Navigate to="/login" replace />}
                />
                <Route
                    path="*"
                    element={isAuthenticated ? <Navigate to="/welcome" replace /> : <Navigate to="/login" replace />}
                />
            </Routes>
        </BrowserRouter>
    )
}

export default App