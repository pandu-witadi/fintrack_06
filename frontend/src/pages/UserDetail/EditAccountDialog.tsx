import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Eye, EyeOff } from "lucide-react"
import { useState } from "react"

interface EditAccountDialogProps {
    isOpen: boolean
    onClose: () => void
    initialFullname: string
    initialUsername: string
    initialEmail: string
    initialRole: string
    initialType: "indv" | "corp" | "govt" | "other"
    onSubmit: (data: {
        fullname: string
        username: string
        email: string
        role: string
        type: "indv" | "corp" | "govt" | "other"
    }) => void
    error: string | null
}

export const EditAccountDialog = ({
    isOpen,
    onClose,
    initialFullname,
    initialUsername,
    initialEmail,
    initialRole,
    initialType,
    onSubmit,
    error
}: EditAccountDialogProps) => {
    const [fullname, setFullname] = useState(initialFullname)
    const [username, setUsername] = useState(initialUsername)
    const [email, setEmail] = useState(initialEmail)
    const [role, setRole] = useState(initialRole)
    const [type, setType] = useState<"indv" | "corp" | "govt" | "other">(initialType)
    const [showPassword, setShowPassword] = useState(false)
    const [newPassword, setNewPassword] = useState("")

    const handleSubmit = () => {
        onSubmit({
            fullname,
            username,
            email,
            role,
            type
        })
        setShowPassword(false)
        setNewPassword("")
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Account Information</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    {error && (
                        <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                            {error}
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="fullname">Full name</Label>
                        <Input
                            id="fullname"
                            value={fullname}
                            onChange={(e) => setFullname(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input
                            id="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email address</Label>
                        <Input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="role">Role</Label>
                        <select
                            id="role"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                            <option value="finance">Finance</option>
                            <option value="vendor">Vendor</option>
                            <option value="guest">Guest</option>
                            <option value="govt">Government</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="type">User type</Label>
                        <select
                            id="type"
                            value={type}
                            onChange={(e) => setType(e.target.value as "indv" | "corp" | "govt" | "other")}
                            className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <option value="indv">Individual</option>
                            <option value="corp">Corporate</option>
                            <option value="govt">Government</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">New password (leave blank to keep current)</Label>
                        <div className="relative">
                            <Input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Enter new password"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? (
                                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                                ) : (
                                    <Eye className="h-4 w-4 text-muted-foreground" />
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit}>
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}