import { useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { projectService, type CreateProjectRequest } from "@/services/project"
import { useAuth } from "@/contexts/AuthProvider"

interface AddProjectFormProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
}

export const AddProjectForm = ({ isOpen, onClose, onSuccess }: AddProjectFormProps) => {
    const { user } = useAuth()
    const [tagsInput, setTagsInput] = useState("")
    const [newProject, setNewProject] = useState<CreateProjectRequest>({
        code: "",
        title: "",
        note: "",
        active: true,
        done: false,
        typ: "project",
        stDate: new Date().toISOString().split("T")[0],
        arrHeader: [],
        arrBudget: [],
        arrActual: [],
        arrTransaction: [],
    })
    const [error, setError] = useState<string | null>(null)

    const handleAddProject = async () => {
        setError(null)

        // Validate required fields
        if (!newProject.code.trim()) {
            setError("Project code is required")
            return
        }
        if (!newProject.title.trim()) {
            setError("Project title is required")
            return
        }

        if (!user) {
            setError("User not authenticated")
            return
        }

        // Parse tags from comma-separated input
        const parsedTags = tagsInput
            .split(",")
            .map(tag => tag.trim())
            .filter(tag => tag.length > 0)

        try {
            await projectService.create_project({ ...newProject, tags: parsedTags, updatedBy: user._id })
            onClose()
            onSuccess()
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create project")
        }
    }

    const typs = ["project", "routine", "other"]

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Add Project</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    {error && (
                        <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm">
                            {error}
                        </div>
                    )}
                    <div className="grid gap-2">
                        <label htmlFor="code">Project Code</label>
                        <Input
                            id="code"
                            value={newProject.code}
                            onChange={(e) => setNewProject({ ...newProject, code: e.target.value })}
                            placeholder="Enter project code"
                        />
                    </div>
                    <div className="grid gap-2">
                        <label htmlFor="title">Project Title</label>
                        <Input
                            id="title"
                            value={newProject.title}
                            onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                            placeholder="Enter project title"
                        />
                    </div>
                    <div className="grid gap-2">
                        <label htmlFor="note">Note</label>
                        <Input
                            id="note"
                            value={newProject.note}
                            onChange={(e) => setNewProject({ ...newProject, note: e.target.value })}
                            placeholder="Enter note"
                        />
                    </div>
                    <div className="grid gap-2">
                        <label htmlFor="typ">Type</label>
                        <select
                            id="typ"
                            value={newProject.typ}
                            onChange={(e) => setNewProject({ ...newProject, typ: e.target.value as "project" | "routine" | "other" })}
                            className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {typs.map((typ) => (
                                <option key={typ} value={typ}>
                                    {typ.charAt(0).toUpperCase() + typ.slice(1)}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={newProject.active}
                                    onChange={(e) => setNewProject({ ...newProject, active: e.target.checked })}
                                    className="rounded border-gray-300 text-primary focus:ring-primary"
                                />
                                <span>Active</span>
                            </label>
                        </div>
                        <div className="grid gap-2">
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={newProject.done}
                                    onChange={(e) => setNewProject({ ...newProject, done: e.target.checked })}
                                    className="rounded border-gray-300 text-primary focus:ring-primary"
                                />
                                <span>Done</span>
                            </label>
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <label htmlFor="stDate">Start Date</label>
                        <Input
                            id="stDate"
                            type="date"
                            lang="ko"
                            value={newProject.stDate}
                            onChange={(e) => setNewProject({ ...newProject, stDate: e.target.value })}
                            className="h-10"
                        />
                    </div>
                    <div className="grid gap-2">
                        <label htmlFor="endDate">End Date</label>
                        <Input
                            id="endDate"
                            type="date"
                            lang="ko"
                            value={newProject.endDate || ""}
                            onChange={(e) => setNewProject({ ...newProject, endDate: e.target.value || undefined })}
                            className="h-10"
                        />
                    </div>
                    <div className="grid gap-2">
                        <label htmlFor="tags">Tags (comma-separated)</label>
                        <Input
                            id="tags"
                            value={tagsInput}
                            onChange={(e) => setTagsInput(e.target.value)}
                            placeholder="e.g., lci, lcd, test"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={handleAddProject}>Add Project</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}