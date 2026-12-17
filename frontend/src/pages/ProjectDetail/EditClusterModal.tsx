import { useState, useEffect } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { clusterService, type Cluster } from "@/services/cluster"
import { useAuth } from "@/contexts/AuthProvider"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { successToast, errorToast } from "@/lib/toast"

interface EditClusterModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    cluster: Cluster | null
}

export const EditClusterModal = ({ isOpen, onClose, onSuccess, cluster }: EditClusterModalProps) => {
    const { user } = useAuth()
    const [title, setTitle] = useState(cluster?.title || "")
    const [type, setType] = useState<"income" | "expense">(cluster?.type || "expense")
    const [tagsInput, setTagsInput] = useState(cluster?.tags?.join(", ") || "")
    const [loading, setLoading] = useState(false)

    // Reset form state when cluster changes
    useEffect(() => {
        if (cluster) {
            setTitle(cluster.title || "")
            setType(cluster.type || "expense")
            setTagsInput(cluster.tags?.join(", ") || "")
        } else {
            setTitle("")
            setType("expense")
            setTagsInput("")
        }
    }, [cluster])

    const handleEditCluster = async () => {
        if (!cluster) return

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

            await clusterService.updateCluster(cluster._id, {
                title,
                type,
                tags: parsedTags.length > 0 ? parsedTags : undefined,
                updatedBy: user._id,
            })
            successToast("Cluster updated", "Your changes have been saved")
            onSuccess()
        } catch (err) {
            errorToast("Failed to update cluster", "Please try again")
        } finally {
            setLoading(false)
        }
    }

    const handleClose = () => {
        setTitle("")
        setType("expense")
        setTagsInput("")
        onClose()
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Edit Cluster</DialogTitle>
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
                    <Button variant="outline" onClick={handleClose}>
                        Cancel
                    </Button>
                    <Button onClick={handleEditCluster} disabled={loading || !title}>
                        {loading ? "Saving..." : "Save Changes"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}