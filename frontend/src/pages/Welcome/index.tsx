import { Navigate } from "react-router-dom"
import { useAuthStore } from "@/store/auth"

import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

export function Welcome() {
    const { isAuthenticated, logout, user } = useAuthStore()

    if (!isAuthenticated || !user) {
        return <Navigate to="/login" replace />
    }

    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="w-full max-w-sm">
                <Card>
                    <CardHeader>
                        <CardTitle>Welcome, {user.username}</CardTitle>
                        <CardDescription>
                            You are authenticated. Your role is {user.role}.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={logout}>Logout</Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

export default Welcome