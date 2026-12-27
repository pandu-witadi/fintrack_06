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
import { clusterService, type CreateClusterRequest } from "@/services/cluster"
import { useAuth } from "@/contexts/AuthProvider"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { successToast, errorToast } from "@/lib/toast"

interface AddClusterModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    projectId: string
}

export const AddClusterModal = ({ isOpen, onClose, onSuccess, projectId }: AddClusterModalProps) => {
    const { user } = useAuth()
    const [title, setTitle] = useState("")
    const [type, setType] = useState<"income" | "expense">("expense")
    const [tagsInput, setTagsInput] = useState("")
    const [loading, setLoading] = useState(false)

    const handleAddCluster = async () => {
        setLoading(true)

        try {
            if (!user) {
                errorToast("User not authenticated", "Please log in again")
                return
            }

            const parsedTags = tagsInput
                .split(",")
                .map(t => t.trim())
                .filter(t => t.length > 0)

            const clusterData: CreateClusterRequest = {
                title,
                type,
                project: projectId,
                tags: parsedTags.length > 0 ? parsedTags : undefined,
                updatedBy: user._id,
            }

            await clusterService.createCluster(clusterData)
            successToast("Cluster created", "Your cluster has been added successfully")
            onSuccess()
        } catch (err) {
            errorToast("Failed to create cluster", "Please try again")
        } finally {
            setLoading(false)
        }
    }

    const handleClose = (open: boolean) => {
        if (!open) {
            setTitle("")
            setType("expense")
            setTagsInput("")
            onClose()
        }
    }

    const handleCancel = () => {
        handleClose(false)
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Add New Cluster</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="title">Cluster Title</Label>
                        <Input
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Enter cluster title"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Cluster Type</Label>
                        <RadioGroup
                            value={type}
                            onValueChange={(value) => setType(value as "income" | "expense")}
                        >
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="income" id="income" />
                                <Label htmlFor="income">Income</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="expense" id="expense" />
                                <Label htmlFor="expense">Expense</Label>
                            </div>
                        </RadioGroup>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="tags">Tags (comma-separated)</Label>
                        <Input
                            id="tags"
                            value={tagsInput}
                            onChange={(e) => setTagsInput(e.target.value)}
                            placeholder="tag1, tag2, tag3"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={handleCancel}>
                        Cancel
                    </Button>
                    <Button onClick={handleAddCluster} disabled={loading || !title}>
                        {loading ? "Creating..." : "Create Cluster"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}