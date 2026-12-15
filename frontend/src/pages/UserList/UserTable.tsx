import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from "@/components/ui/table"
import { ArrowUp, ArrowDown } from "lucide-react"
import { formatNumber, formatDate, formatDateTime } from "@/utils/formatters"

import type { User } from "./types"

interface UserTableProps {
    users: User[]
    loading: boolean
    selectedUsers: Set<string>
    isAllSelected: boolean
    sortField: string
    sortOrder: string
    onToggleSelectAll: () => void
    onToggleSelection: (userId: string) => void
    onSort: (field: string) => void
}

export const UserTable = ({
    users,
    loading,
    selectedUsers,
    isAllSelected,
    sortField,
    sortOrder,
    onToggleSelectAll,
    onToggleSelection,
    onSort
}: UserTableProps) => {
    const getSortIcon = (field: string) => {
        if (sortField !== field) return <ArrowUp className="w-4 h-4 opacity-20" />
        return sortOrder === "asc" ? (
            <ArrowDown className="w-4 h-4" />
        ) : (
            <ArrowUp className="w-4 h-4" />
        )
    }

    if (loading) {
        return <div className="text-center py-8">Loading users...</div>
    }

    if (users.length === 0) {
        return <div className="text-center py-8 text-muted-foreground">No users found</div>
    }

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead className="w-[50px] bg-zinc-50">
                        <input
                            type="checkbox"
                            checked={isAllSelected}
                            onChange={onToggleSelectAll}
                            className="rounded border-gray-300 text-primary focus:ring-primary"
                        />
                    </TableHead>
                    <TableHead
                        className="cursor-pointer hover:bg-muted/50 bg-zinc-50"
                        onClick={() => onSort("username")}
                        style={{ display: "table-cell", verticalAlign: "middle" }}
                    >
                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                            {getSortIcon("username")} <span>Username</span>
                        </span>
                    </TableHead>
                    <TableHead
                        className="cursor-pointer hover:bg-muted/50 bg-zinc-50"
                        onClick={() => onSort("email")}
                        style={{ display: "table-cell", verticalAlign: "middle" }}
                    >
                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                            {getSortIcon("email")} <span>Email</span>
                        </span>
                    </TableHead>
                    <TableHead
                        className="cursor-pointer hover:bg-muted/50 bg-zinc-50"
                        onClick={() => onSort("role")}
                        style={{ display: "table-cell", verticalAlign: "middle" }}
                    >
                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                            {getSortIcon("role")} <span>Role</span>
                        </span>
                    </TableHead>
                    <TableHead
                        className="cursor-pointer hover:bg-muted/50 bg-zinc-50"
                        onClick={() => onSort("type")}
                        style={{ display: "table-cell", verticalAlign: "middle" }}
                    >
                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                            {getSortIcon("type")} <span>Type</span>
                        </span>
                    </TableHead>
                    <TableHead
                        className="cursor-pointer hover:bg-muted/50 bg-zinc-50"
                        onClick={() => onSort("deposit")}
                        style={{ display: "table-cell", verticalAlign: "middle" }}
                    >
                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                            {getSortIcon("deposit")} <span>Deposit Total</span>
                        </span>
                    </TableHead>
                    <TableHead
                        className="cursor-pointer hover:bg-muted/50 bg-zinc-50"
                        onClick={() => onSort("lastAccess")}
                        style={{ display: "table-cell", verticalAlign: "middle" }}
                    >
                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                            {getSortIcon("lastAccess")} <span>Last Access</span>
                        </span>
                    </TableHead>
                    <TableHead
                        className="cursor-pointer hover:bg-muted/50 bg-zinc-50"
                        onClick={() => onSort("createdAt")}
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
                        onSelect={() => onToggleSelection(user._id)}
                    >
                        <TableCell>
                            <input
                                type="checkbox"
                                checked={selectedUsers.has(user._id)}
                                onChange={() => onToggleSelection(user._id)}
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
    )
}