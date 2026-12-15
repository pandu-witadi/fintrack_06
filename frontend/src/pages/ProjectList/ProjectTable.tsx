import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from "@/components/ui/table"
import { ArrowUp, ArrowDown } from "lucide-react"
import { Link } from "react-router-dom"

import type { Project } from "./types"

interface ProjectTableProps {
    projects: Project[]
    loading: boolean
    selectedProjects: Set<string>
    isAllSelected: boolean
    sortField: string
    sortOrder: string
    onToggleSelectAll: () => void
    onToggleSelection: (projectId: string) => void
    onSort: (field: string) => void
}

export const ProjectTable = ({
    projects,
    loading,
    selectedProjects,
    isAllSelected,
    sortField,
    sortOrder,
    onToggleSelectAll,
    onToggleSelection,
    onSort
}: ProjectTableProps) => {
    const getSortIcon = (field: string) => {
        if (sortField !== field) return <ArrowUp className="w-4 h-4 opacity-20" />
        return sortOrder === "asc" ? (
            <ArrowDown className="w-4 h-4" />
        ) : (
            <ArrowUp className="w-4 h-4" />
        )
    }

    const formatYearMonth = (dateString: string): string => {
        if (!dateString) return "N/A"
        const date = new Date(dateString)
        if (isNaN(date.getTime())) return "N/A"
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, "0")
        return `${year}-${month}`
    }

    if (loading) {
        return <div className="text-center py-8">Loading projects...</div>
    }

    if (projects.length === 0) {
        return <div className="text-center py-8 text-muted-foreground">No projects found</div>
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
                        onClick={() => onSort("title")}
                        style={{ display: "table-cell", verticalAlign: "middle" }}
                    >
                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                            {getSortIcon("title")} <span className="hover:text-primary transition-colors">Title</span>
                        </span>
                    </TableHead>
                    <TableHead
                        className="bg-zinc-50"
                        style={{ display: "table-cell", verticalAlign: "middle" }}
                    >
                        <span>Tags</span>
                    </TableHead>
                    <TableHead
                        className="cursor-pointer hover:bg-muted/50 bg-zinc-50"
                        onClick={() => onSort("typ")}
                        style={{ display: "table-cell", verticalAlign: "middle" }}
                    >
                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                            {getSortIcon("typ")} <span>Type</span>
                        </span>
                    </TableHead>
                    <TableHead
                        className="cursor-pointer hover:bg-muted/50 bg-zinc-50"
                        onClick={() => onSort("active")}
                        style={{ display: "table-cell", verticalAlign: "middle" }}
                    >
                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                            {getSortIcon("active")} <span>Active</span>
                        </span>
                    </TableHead>
                    <TableHead
                        className="cursor-pointer hover:bg-muted/50 bg-zinc-50"
                        onClick={() => onSort("done")}
                        style={{ display: "table-cell", verticalAlign: "middle" }}
                    >
                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                            {getSortIcon("done")} <span>Done</span>
                        </span>
                    </TableHead>
                    <TableHead
                        className="cursor-pointer hover:bg-muted/50 bg-zinc-50"
                        onClick={() => onSort("stDate")}
                        style={{ display: "table-cell", verticalAlign: "middle" }}
                    >
                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                            {getSortIcon("stDate")} <span>Date</span>
                        </span>
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {projects.map((project) => (
                    <TableRow
                        key={project._id}
                        isSelected={selectedProjects.has(project._id)}
                        onSelect={() => onToggleSelection(project._id)}
                    >
                        <TableCell>
                            <input
                                type="checkbox"
                                checked={selectedProjects.has(project._id)}
                                onChange={() => onToggleSelection(project._id)}
                                className="rounded border-gray-300 text-primary focus:ring-primary"
                            />
                        </TableCell>
                        <TableCell>
                            <div className="flex flex-col gap-0.5">
                                <Link to={`/projects/${project._id}`} className="font-medium text-foreground hover:text-primary hover:underline transition-all">
                                    {project.title}
                                </Link>
                                <span className="text-xs italic text-muted-foreground font-mono">{project.code}</span>
                            </div>
                        </TableCell>
                        <TableCell>
                            <div className="flex flex-col gap-1">
                                {project.tags.map((tag, index) => (
                                    <span
                                        key={index}
                                        className="inline-flex items-center px-2 py-1 rounded text-xs font-medium"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </TableCell>
                        <TableCell>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                {project.typ}
                            </span>
                        </TableCell>
                        <TableCell>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${project.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                {project.active ? 'Yes' : 'No'}
                            </span>
                        </TableCell>
                        <TableCell>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${project.done ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>
                                {project.done ? 'Yes' : 'No'}
                            </span>
                        </TableCell>
                        <TableCell>{formatYearMonth(project.stDate)}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    )
}