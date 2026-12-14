import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { FilterBar } from "./FilterBar"
import { UserTable } from "./UserTable"
import { AddUserForm } from "./AddUserForm"
import type { User } from "./types"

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

    return (
        <div className="p-4">
            <Card>
                <CardContent>
                    <FilterBar
                        searchFilter={searchFilter}
                        setSearchFilter={setSearchFilter}
                        roleFilter={roleFilter}
                        setRoleFilter={setRoleFilter}
                        typeFilter={typeFilter}
                        setTypeFilter={setTypeFilter}
                        isAddUserOpen={isAddUserOpen}
                        setIsAddUserOpen={setIsAddUserOpen}
                        selectedUsers={selectedUsers}
                        users={users}
                    />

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

                    <UserTable
                        users={users}
                        loading={loading}
                        selectedUsers={selectedUsers}
                        isAllSelected={isAllSelected}
                        sortField={sortField}
                        sortOrder={sortOrder}
                        onToggleSelectAll={toggleSelectAll}
                        onToggleSelection={toggleSelection}
                        onSort={handleSort}
                    />
                </CardContent>
            </Card>
        </div>
    )
}

export default UserList