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
import { projectService, type UpdateProjectRequest } from "@/services/project"
import { useAuth } from "@/contexts/AuthProvider"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { DateInput } from "@/components/ui/date-input"

interface EditProjectFormProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    project: {
        _id: string
        code: string
        title: string
        note: string
        active: boolean
        done: boolean
        typ: "project" | "routine" | "other"
        tags: string[]
        stDate: string
        endDate?: string
    }
}

export const EditProjectForm = ({ isOpen, onClose, onSuccess, project }: EditProjectFormProps) => {
    const { user } = useAuth()
    const [tagsInput, setTagsInput] = useState(project.tags.join(", "))
    const [formData, setFormData] = useState<UpdateProjectRequest>({
        code: project.code,
        title: project.title,
        note: project.note,
        active: project.active,
        done: project.done,
        typ: project.typ,
        stDate: project.stDate,
        endDate: project.endDate,
    })
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    const handleUpdateProject = async () => {
        setError(null)
        setLoading(true)

        try {
            if (!user) {
                setError("User not authenticated")
                return
            }

            const parsedTags = tagsInput
                .split(",")
                .map(t => t.trim())
                .filter(t => t.length > 0)

            const updateData: UpdateProjectRequest = {
                ...formData,
                tags: parsedTags.length > 0 ? parsedTags : undefined,
                updatedBy: user.id,
            }

            await projectService.updateProject(project._id, updateData)
            onSuccess()
        } catch (err) {
            setError("Failed to update project")
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (field: keyof UpdateProjectRequest, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }))
    }

    const formatDateForInput = (dateString: string | undefined): string => {
        if (!dateString) return ""
        const date = new Date(dateString)
        if (isNaN(date.getTime())) return ""
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
    }

    const formatDateForInput = (dateString: string | undefined): string => {
        if (!dateString) return ""
        const date = new Date(dateString)
        if (isNaN(date.getTime())) return ""
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Edit Project</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="code">Project Code</Label>
                        <Input
                            id="code"
                            value={formData.code || ""}
                            onChange={e => handleChange("code", e.target.value)}
                            placeholder="Enter project code"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                            id="title"
                            value={formData.title || ""}
                            onChange={e => handleChange("title", e.target.value)}
                            placeholder="Enter project title"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Type</Label>
                        <RadioGroup
                            value={formData.typ}
                            onValueChange={value => handleChange("typ", value)}
                        >
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="project" id="project" />
                                <Label htmlFor="project">Project</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="routine" id="routine" />
                                <Label htmlFor="routine">Routine</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="other" id="other" />
                                <Label htmlFor="other">Other</Label>
                            </div>
                        </RadioGroup>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="stDate">Start Date</Label>
                        <DateInput
                            id="stDate"
                            value={formData.stDate || ""}
                            onChange={e => handleChange("stDate", e)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="endDate">End Date (optional)</Label>
                        <DateInput
                            id="endDate"
                            value={formData.endDate || ""}
                            onChange={e => handleChange("endDate", e)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="tags">Tags (comma-separated)</Label>
                        <Input
                            id="tags"
                            value={tagsInput}
                            onChange={e => setTagsInput(e.target.value)}
                            placeholder="tag1, tag2, tag3"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="note">Note</Label>
                        <Textarea
                            id="note"
                            value={formData.note || ""}
                            onChange={e => handleChange("note", e.target.value)}
                            placeholder="Enter project note"
                            rows={3}
                        />
                    </div>
                    <div className="space-y-3">
                        <Label className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                checked={formData.active ?? false}
                                onChange={e => handleChange("active", e.target.checked)}
                                className="rounded"
                            />
                            <span>Active</span>
                        </Label>
                        <Label className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                checked={formData.done ?? false}
                                onChange={e => handleChange("done", e.target.checked)}
                                className="rounded"
                            />
                            <span>Done</span>
                        </Label>
                    </div>
                </div>
                {error && <div className="text-red-500 text-sm">{error}</div>}
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={handleUpdateProject} disabled={loading}>
                        {loading ? "Saving..." : "Save Changes"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}