import { ArrowLeft, MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"

interface UserProfileSectionProps {
    displayName: string
}

export const UserProfileSection = ({ }: UserProfileSectionProps) => {
    const navigate = useNavigate()
    
    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
            <div className="flex items-center gap-3">
                <Button variant="outline" size="icon" onClick={() => navigate("/users")}>
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">User details</h2>
                    <p className="text-sm text-muted-foreground">Manage account, deposits and bank information</p>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <Button variant="outline" size="icon">
                    <MoreHorizontal className="w-5 h-5" />
                </Button>
            </div>
        </div>
    )
}