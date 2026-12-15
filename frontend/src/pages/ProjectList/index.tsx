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
import { ProjectTable } from "./ProjectTable"
import { AddProjectForm } from "./AddProjectForm"
import type { Project } from "./types"

export const ProjectList = () => {
    const [projects, setProjects] = useState<Project[]>([])
    const [loading, setLoading] = useState(true)

    // Sorting
    const [sortField, setSortField] = useState("createdAt")
    const [sortOrder, setSortOrder] = useState("desc")

    // Filter state
    const [searchFilter, setSearchFilter] = useState("")
    const [typFilter, setTypFilter] = useState("")
    const [activeFilter, setActiveFilter] = useState("")
    const [doneFilter, setDoneFilter] = useState("")
    const [yearFilter, setYearFilter] = useState(new Date().getFullYear().toString())
    const [tagFilter, setTagFilter] = useState("")

    // Bulk selection
    const [selectedProjects, setSelectedProjects] = useState<Set<string>>(new Set())

    // Add project modal
    const [isAddProjectOpen, setIsAddProjectOpen] = useState(false)

    // Delete confirmation
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [projectsToDelete, setProjectsToDelete] = useState<Project[]>([])

    // Fetch projects
    const fetchProjects = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams({
                sortField,
                sortOrder,
            })

            if (searchFilter) params.append("code", searchFilter)
            if (typFilter) params.append("typ", typFilter)
            if (activeFilter) params.append("active", activeFilter)
            if (doneFilter) params.append("done", doneFilter)
            if (tagFilter) params.append("tags", tagFilter)
            if (yearFilter) params.append("year", yearFilter)

            const response = await fetch(import.meta.env.VITE_API_URL + "/api/projects?" + params.toString())
            const data = await response.json()
            setProjects(Array.isArray(data) ? data : (data.data || []))
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Failed to load projects"
            // eslint-disable-next-line no-console
            console.error(errorMessage)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchProjects()
    }, [sortField, sortOrder, searchFilter, typFilter, activeFilter, doneFilter, yearFilter, tagFilter])

    // Toggle selection
    const toggleSelection = (projectId: string) => {
        const newSelected = new Set(selectedProjects)
        if (newSelected.has(projectId)) {
            newSelected.delete(projectId)
        } else {
            newSelected.add(projectId)
        }
        setSelectedProjects(newSelected)
    }

    const toggleSelectAll = () => {
        if (selectedProjects.size === projects.length) {
            setSelectedProjects(new Set())
        } else {
            setSelectedProjects(new Set(projects.map((p) => p._id)))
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
        const projectsToDel = projects.filter((p) => selectedProjects.has(p._id))
        setProjectsToDelete(projectsToDel)
        setShowDeleteConfirm(true)
    }

    const confirmDelete = async () => {
        try {
            const promises = projectsToDelete.map((p) =>
                fetch(import.meta.env.VITE_API_URL + `/api/projects/${p._id}`, {
                    method: "DELETE",
                })
            )
            await Promise.all(promises)
            setSelectedProjects(new Set())
            setProjectsToDelete([])
            setShowDeleteConfirm(false)
            fetchProjects()
        } catch (err) {
            // eslint-disable-next-line no-console
            console.error(err)
        }
    }

    const cancelDelete = () => {
        setProjectsToDelete([])
        setShowDeleteConfirm(false)
    }

    const isAllSelected = projects.length > 0 && selectedProjects.size === projects.length

    return (
        <div className="p-4">
            <Card>
                <CardContent>
                    <FilterBar
                        searchFilter={searchFilter}
                        setSearchFilter={setSearchFilter}
                        typFilter={typFilter}
                        setTypFilter={setTypFilter}
                        activeFilter={activeFilter}
                        setActiveFilter={setActiveFilter}
                        doneFilter={doneFilter}
                        setDoneFilter={setDoneFilter}
                        yearFilter={yearFilter}
                        setYearFilter={setYearFilter}
                        tagFilter={tagFilter}
                        setTagFilter={setTagFilter}
                        isAddProjectOpen={isAddProjectOpen}
                        setIsAddProjectOpen={setIsAddProjectOpen}
                    />

                    {/* Add Project Modal */}
                    <AddProjectForm
                        isOpen={isAddProjectOpen}
                        onClose={() => setIsAddProjectOpen(false)}
                        onSuccess={fetchProjects}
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
                                        You are about to delete {projectsToDelete.length} project(s):
                                    </p>
                                    <div className="max-h-64 overflow-y-auto space-y-2">
                                        {projectsToDelete.map((project) => (
                                            <div
                                                key={project._id}
                                                className="flex items-center justify-between p-2 bg-secondary rounded"
                                            >
                                                <div>
                                                    <div className="font-medium text-sm">{project.code} - {project.title}</div>
                                                    <div className="text-xs text-gray-500">{project.typ}</div>
                                                </div>
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${project.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                                    {project.active ? 'Active' : 'Inactive'}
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
                                        Delete {projectsToDelete.length} project(s)
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Bulk Actions */}
                    {selectedProjects.size > 0 && (
                        <div className="mb-4">
                            <DropdownMenu>
                                <DropdownMenuTrigger>
                                    <span className="cursor-pointer text-sm text-muted-foreground hover:text-primary border border-blue-500 rounded px-2 py-1">
                                        {selectedProjects.size} selected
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

                    <ProjectTable
                        projects={projects}
                        loading={loading}
                        selectedProjects={selectedProjects}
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

export default ProjectList