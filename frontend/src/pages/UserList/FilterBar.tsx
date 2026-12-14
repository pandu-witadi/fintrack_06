import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PlusIcon } from "lucide-react"
import { formatNumber } from "@/utils/formatters"
import type { User } from "./types"

interface FilterBarProps {
    searchFilter: string
    setSearchFilter: (val: string) => void
    roleFilter: string
    setRoleFilter: (val: string) => void
    typeFilter: string
    setTypeFilter: (val: string) => void
    isAddUserOpen: boolean
    setIsAddUserOpen: (val: boolean) => void
    selectedUsers: Set<string>
    users: User[]
}



export const FilterBar = ({
    searchFilter,
    setSearchFilter,
    roleFilter,
    setRoleFilter,
    typeFilter,
    setTypeFilter,
    setIsAddUserOpen,
    selectedUsers,
    users
}: FilterBarProps) => {
    const roles = ["admin", "finance", "user", "vendor", "guest", "govt"]
    const types = ["indv", "corp", "govt", "other"]

    return (
        <div className="flex flex-wrap gap-4 mb-4 items-center">
            <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="h-8" style={{ backgroundColor: '#f3e8ff', color: '#9333ea', borderColor: '#e9d5ff' }} onClick={() => setIsAddUserOpen(true)}>
                    <PlusIcon className="mr-2 h-4 w-4" />
                    User
                </Button>
            </div>
            <div className="flex-1 min-w-[200px]">
                <Input
                    type="text"
                    placeholder="Search username or email..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="w-full h-8"
                />
            </div>
            <div className="w-[150px]">
                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="flex h-8 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <option value="">All Roles</option>
                    {roles.map((role) => (
                        <option key={role} value={role}>
                            {role.charAt(0).toUpperCase() + role.slice(1)}
                        </option>
                    ))}
                </select>
            </div>
            <div className="w-[150px]">
                <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="flex h-8 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <option value="">All Types</option>
                    {types.map((type) => (
                        <option key={type} value={type}>
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                        </option>
                    ))}
                </select>
            </div>
            <div className="flex items-center gap-2 ml-auto">
                <span className="text-sm font-medium text-muted-foreground">
                    Total:
                </span>
                <span className="text-sm font-bold">
                    {formatNumber(
                        Array.from(selectedUsers).reduce(
                            (sum, userId) => {
                                const user = users.find((u) => u._id === userId)
                                return sum + (user?.deposit?.total ?? 0)
                            },
                            0
                        )
                    )}
                </span>
            </div>
        </div>
    )
}