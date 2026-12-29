import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { Login } from "./pages/Login"
import { useAuth } from "./contexts/AuthProvider"
import { MainLayout } from "./components/MainLayout"
import { ProjectList } from "./pages/ProjectList"
import { ProjectDetail } from "./pages/ProjectDetail"
import { TransactionViewEdit } from "./pages/ProjectDetail/TransactionViewEdit"
import { UserList } from "./pages/UserList"
import { UserDetail } from "./pages/UserDetail"
import { TimeActual } from "./pages/TimeActual"
import { ThemeProvider } from "./components/theme-provider"

function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const { isAuthenticated } = useAuth()
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }
    return children
}

export function App() {
    return (
        <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/" element={
                        <ProtectedRoute>
                            <MainLayout />
                        </ProtectedRoute>
                    }>
                    <Route index element={<div>Dashboard</div>} />
                    <Route path="/projects" element={<ProjectList />} />
                    <Route path="/projects/:id" element={<ProjectDetail />} />
                    <Route path="/projects/:id/transaction/:transactionId" element={<TransactionViewEdit />} />
                    <Route path="/users" element={<UserList />} />
                    <Route path="/users/:id" element={<UserDetail />} />
                    <Route path="/time-actual" element={<TimeActual />} />
                    </Route>
                    <Route
                        path="*"
                        element={
                            <ProtectedRoute>
                                <Navigate to="/" replace />
                            </ProtectedRoute>
                        }
                    />
                </Routes>
            </BrowserRouter>
        </ThemeProvider>    
    )
}

export default App