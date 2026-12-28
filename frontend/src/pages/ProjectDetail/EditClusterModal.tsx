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

interface FormState {
    title: string
    type: "income" | "expense"
    tags: string[]
}

interface EditClusterModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    cluster: Cluster | null
}

const INITIAL_TAGS_SEPARATOR = ", "

export const EditClusterModal = ({ isOpen, onClose, onSuccess, cluster }: EditClusterModalProps) => {
    const { user } = useAuth()
    const [formState, setFormState] = useState<FormState>({
        title: "",
        type: "expense",
        tags: [],
    })
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (cluster) {
            setFormState({
                title: cluster.title || "",
                type: cluster.type || "expense",
                tags: cluster.tags || [],
            })
        } else {
            setFormState({
                title: "",
                type: "expense",
                tags: [],
            })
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

            await clusterService.updateCluster(cluster._id, {
                title: formState.title,
                type: formState.type,
                tags: formState.tags.length > 0 ? formState.tags : undefined,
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
            setFormState({
                title: "",
                type: "expense",
                tags: [],
            })
            onClose()
        }
    }

    const handleCancel = () => {
        handleClose(false)
    }

    const handleChange = (field: keyof FormState, value: any) => {
        setFormState(prev => ({ ...prev, [field]: value }))
    }

    const handleTagsChange = (tags: string[]) => {
        setFormState(prev => ({ ...prev, tags }))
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
                                onClick={() => handleChange("type", "expense")}
                                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition-all ${
                                    formState.type === "expense"
                                        ? 'bg-background text-red-600 shadow-sm'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                Expense
                            </button>
                            <button
                                type="button"
                                onClick={() => handleChange("type", "income")}
                                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition-all ${
                                    formState.type === "income"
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
                            value={formState.title}
                            onChange={(e) => handleChange("title", e.target.value)}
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
                            value={formState.tags.join(INITIAL_TAGS_SEPARATOR)}
                            onChange={(e) => handleTagsChange(e.target.value
                                .split(",")
                                .map(t => t.trim())
                                .filter(t => t.length > 0)
                            )}
                            placeholder="tag1, tag2, tag3"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={handleCancel}>
                        Cancel
                    </Button>
                    <Button onClick={handleEditCluster} disabled={loading || !formState.title}>
                        {loading ? "Saving..." : "Save Changes"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}