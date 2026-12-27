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
import { successToast, errorToast } from "@/lib/toast"

interface EditClusterModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    cluster: Cluster | null
}

export const EditClusterModal = ({ isOpen, onClose, onSuccess, cluster }: EditClusterModalProps) => {
    const { user } = useAuth()
    const [title, setTitle] = useState("")
    const [type, setType] = useState<"income" | "expense">("expense")
    const [tagsInput, setTagsInput] = useState("")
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
                    <DialogTitle>Edit Cluster</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    {/* Type Segmented Control */}
                    <div>
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Cluster Type</Label>
                        <div className="grid grid-cols-2 gap-2 p-1 bg-muted rounded-xl">
                            <button
                                type="button"
                                onClick={() => setType("expense")}
                                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition-all ${
                                    !type || type === "expense"
                                        ? 'bg-background text-red-600 shadow-sm'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                Expense
                            </button>
                            <button
                                type="button"
                                onClick={() => setType("income")}
                                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition-all ${
                                    type === "income"
                                        ? 'bg-background text-green-600 shadow-sm'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                Income
                            </button>
                        </div>
                    </div>

                    {/* Title */}
                    <div>
                        <Label htmlFor="title" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                            Title
                        </Label>
                        <Input
                            id="title"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g., Monthly Groceries"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                        />
                    </div>

                    {/* Tags */}
                    <div>
                        <Label htmlFor="tags" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                            Tags
                        </Label>
                        <Input
                            id="tags"
                            type="text"
                            value={tagsInput}
                            onChange={(e) => setTagsInput(e.target.value)}
                            placeholder="tag1, tag2, tag3"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={handleCancel}>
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