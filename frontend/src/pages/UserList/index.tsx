import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import {
    ArrowUp,
    ArrowDown,
    PlusIcon,
    X,
} from "lucide-react"
import { formatNumber, formatDate, formatDateTime } from "@/utils/formatters"
import { AddUserForm } from "./AddUserForm"
// import { userService } from "@/services/user"

interface User {
    _id: string
    username: string
    email: string
    role: string
    type: string
    deposit?: { total?: number }
    createdAt: string
    lastAccess: string
}

export const UserList = () => {
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)

    // Sorting
    const [sortField, setSortField] = useState("lastAccess")
    const [sortOrder, setSortOrder] = useState("desc")

    // Filter state
    const [searchFilter, setSearchFilter] = useState("")
    const [roleFilter, setRoleFilter] = useState("")
    const [typeFilter, setTypeFilter] = useState("")

    // Bulk selection
    const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set())

    // Add user modal
    const [isAddUserOpen, setIsAddUserOpen] = useState(false)

    // Delete confirmation
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [usersToDelete, setUsersToDelete] = useState<User[]>([])

    // Fetch users
    const fetchUsers = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams({
                sortField,
                sortOrder,
            })

            if (searchFilter) params.append("username", searchFilter)
            if (roleFilter) params.append("role", roleFilter)
            if (typeFilter) params.append("type", typeFilter)

            const response = await fetch(import.meta.env.VITE_API_URL + "/api/users?" + params.toString())
            const data = await response.json()
            setUsers(Array.isArray(data) ? data : (data.data || []))
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Failed to load users"
            // eslint-disable-next-line no-console
            console.error(errorMessage)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchUsers()
    }, [sortField, sortOrder, searchFilter, roleFilter, typeFilter])

    // Toggle selection
    const toggleSelection = (userId: string) => {
        const newSelected = new Set(selectedUsers)
        if (newSelected.has(userId)) {
            newSelected.delete(userId)
        } else {
            newSelected.add(userId)
        }
        setSelectedUsers(newSelected)
    }

    const toggleSelectAll = () => {
        if (selectedUsers.size === users.length) {
            setSelectedUsers(new Set())
        } else {
            setSelectedUsers(new Set(users.map((u) => u._id)))
        }
    }

    // Sort handlers
    const handleSort = (field: string) => {
        if (sortField === field) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc")
        } else {
            setSortField(field)
            setSortOrder("desc")
        }
    }

    const getSortIcon = (field: string) => {
        if (sortField !== field) return <ArrowUp className="w-4 h-4 opacity-20" />
        return sortOrder === "asc" ? (
            <ArrowDown className="w-4 h-4" />
        ) : (
            <ArrowUp className="w-4 h-4" />
        )
    }

    // Handle bulk delete - show confirmation with list
    const handleBulkDelete = () => {
        const usersToDel = users.filter((u) => selectedUsers.has(u._id))
        setUsersToDelete(usersToDel)
        setShowDeleteConfirm(true)
    }

    const confirmDelete = async () => {
        try {
            const promises = usersToDelete.map((u) =>
                fetch(import.meta.env.VITE_API_URL + `/api/users/${u._id}`, {
                    method: "DELETE",
                })
            )
            await Promise.all(promises)
            setSelectedUsers(new Set())
            setUsersToDelete([])
            setShowDeleteConfirm(false)
            fetchUsers()
        } catch (err) {
            // eslint-disable-next-line no-console
            console.error(err)
        }
    }

    const cancelDelete = () => {
        setUsersToDelete([])
        setShowDeleteConfirm(false)
    }

    const isAllSelected = users.length > 0 && selectedUsers.size === users.length

    // Available roles for filtering
    const roles = ["admin", "finance", "user", "vendor", "guest", "govt"]

    // Available types for filtering
    const types = ["indv", "corp", "govt", "other"]

    return (
        <div className="p-4">
            <Card>
                <CardContent>
                    {/* Filters */}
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

                    {/* Add User Modal */}
                    <AddUserForm
                        isOpen={isAddUserOpen}
                        onClose={() => setIsAddUserOpen(false)}
                        onSuccess={fetchUsers}
                    />

                    {/* Delete Confirmation Dialog */}
                    {showDeleteConfirm && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                            <div className="bg-card rounded-lg shadow-xl max-w-md w-full mx-4 text-card-foreground">
                                <div className="flex justify-between items-center p-4 border-b">
                                    <h3 className="text-lg font-semibold">Confirm Delete</h3>
                                    <button
                                        onClick={cancelDelete}
                                        className="p-1 rounded-full hover:bg-secondary"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                                <div className="p-4">
                                    <p className="text-sm text-gray-600 mb-3">
                                        You are about to delete {usersToDelete.length} user(s):
                                    </p>
                                    <div className="max-h-64 overflow-y-auto space-y-2">
                                        {usersToDelete.map((user) => (
                                            <div
                                                key={user._id}
                                                className="flex items-center justify-between p-2 bg-secondary rounded"
                                            >
                                                <div>
                                                    <div className="font-medium text-sm">{user.username}</div>
                                                    <div className="text-xs text-gray-500">{user.email}</div>
                                                </div>
                                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                    {user.role}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex justify-end gap-2 p-4 border-t bg-secondary rounded-b-lg">
                                    <Button variant="outline" onClick={cancelDelete}>
                                        Cancel
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        onClick={confirmDelete}
                                    >
                                        Delete {usersToDelete.length} user(s)
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Bulk Actions */}
                    {selectedUsers.size > 0 && (
                        <div className="mb-4">
                            <DropdownMenu>
                                <DropdownMenuTrigger>
                                    <span className="cursor-pointer text-sm text-muted-foreground hover:text-primary border border-blue-500 rounded px-2 py-1">
                                        {selectedUsers.size} selected
                                    </span>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start" className="w-48">
                                    <DropdownMenuItem
                                        className="text-destructive focus:text-destructive"
                                        onClick={handleBulkDelete}
                                    >
                                        Delete
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    )}

                    {/* Loading State */}
                    {loading && (
                        <div className="text-center py-8">Loading users...</div>
                    )}

                    {/* Table */}
                    {!loading && users.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            No users found
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[50px]">
                                        <input
                                            type="checkbox"
                                            checked={isAllSelected}
                                            onChange={toggleSelectAll}
                                            className="rounded border-gray-300 text-primary focus:ring-primary"
                                        />
                                    </TableHead>
                                    <TableHead
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => handleSort("username")}
                                        style={{ display: "table-cell", verticalAlign: "middle" }}
                                    >
                                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                            {getSortIcon("username")} <span>Username</span>
                                        </span>
                                    </TableHead>
                                    <TableHead
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => handleSort("email")}
                                        style={{ display: "table-cell", verticalAlign: "middle" }}
                                    >
                                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                            {getSortIcon("email")} <span>Email</span>
                                        </span>
                                    </TableHead>
                                    <TableHead
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => handleSort("role")}
                                        style={{ display: "table-cell", verticalAlign: "middle" }}
                                    >
                                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                            {getSortIcon("role")} <span>Role</span>
                                        </span>
                                    </TableHead>
                                    <TableHead
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => handleSort("type")}
                                        style={{ display: "table-cell", verticalAlign: "middle" }}
                                    >
                                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                            {getSortIcon("type")} <span>Type</span>
                                        </span>
                                    </TableHead>
                                    <TableHead
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => handleSort("deposit")}
                                        style={{ display: "table-cell", verticalAlign: "middle" }}
                                    >
                                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                            {getSortIcon("deposit")} <span>Deposit Total</span>
                                        </span>
                                    </TableHead>
                                    <TableHead
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => handleSort("lastAccess")}
                                        style={{ display: "table-cell", verticalAlign: "middle" }}
                                    >
                                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                            {getSortIcon("lastAccess")} <span>Last Access</span>
                                        </span>
                                    </TableHead>
                                    <TableHead
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => handleSort("createdAt")}
                                        style={{ display: "table-cell", verticalAlign: "middle" }}
                                    >
                                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                            {getSortIcon("createdAt")} <span>Created At</span>
                                        </span>
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.map((user) => (
                                    <TableRow
                                        key={user._id}
                                        isSelected={selectedUsers.has(user._id)}
                                        onSelect={() => toggleSelection(user._id)}
                                    >
                                        <TableCell>
                                            <input
                                                type="checkbox"
                                                checked={selectedUsers.has(user._id)}
                                                onChange={() => toggleSelection(user._id)}
                                                className="rounded border-gray-300 text-primary focus:ring-primary"
                                            />
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            <div className="flex flex-col">
                                                <a
                                                    href={`/users/${user._id}`}
                                                    className="text-primary hover:underline cursor-pointer"
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                    }}
                                                >
                                                    {user.username}
                                                </a>
                                                <span className="text-xs italic text-muted-foreground">
                                                    {user.fullname || "-"}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell>
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                {user.role}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                {user.type}
                                            </span>
                                        </TableCell>
                                        <TableCell>{formatNumber(user.deposit?.total ?? 0)}</TableCell>
                                        <TableCell>{formatDateTime(user.lastAccess)}</TableCell>
                                        <TableCell>{formatDate(user.createdAt)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}

// export { UserList }
export default UserList