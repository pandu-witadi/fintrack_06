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
import { clusterService } from "@/services/cluster"
import { useAuth } from "@/contexts/AuthProvider"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { successToast, errorToast } from "@/lib/toast"

interface AddBudgetFormProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    clusterId: string
    cluster: any
    projectId: string
}

export const AddBudgetForm = ({ isOpen, onClose, onSuccess, clusterId, cluster, projectId }: AddBudgetFormProps) => {
    const { user } = useAuth()
    const [title, setTitle] = useState("")
    const [type, setType] = useState<"income" | "expense">("expense")
    const [amount, setAmount] = useState("")
    const [tagsInput, setTagsInput] = useState("")
    const [loading, setLoading] = useState(false)
    // Use passed projectId, fallback to cluster.project if needed
    const clusterProjectId = cluster?.project || ""
    const finalProjectId = projectId || clusterProjectId

    const handleAddBudget = async () => {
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

            const amountNum = parseFloat(amount)
            if (isNaN(amountNum)) {
                errorToast("Invalid amount", "Please enter a valid number")
                return
            }

            const budgetData = {
                title,
                type,
                amount: amountNum,
                cluster: clusterId,
                project: finalProjectId,
                tags: parsedTags.length > 0 ? parsedTags : [],
                updatedBy: user._id,
            }

            await clusterService.createBudget(budgetData)
            successToast("Budget created", "Your budget has been added successfully")
            onSuccess()
        } catch (err) {
            errorToast("Failed to create budget", "Please try again")
        } finally {
            setLoading(false)
        }
    }

    const handleClose = (open: boolean) => {
        if (!open) {
            setTitle("")
            setType("expense")
            setAmount("")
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
                    <DialogTitle>Add New Budget</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="title">Budget Title</Label>
                        <Input
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Enter budget title"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Budget Type</Label>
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
                        <Label htmlFor="amount">Amount</Label>
                        <Input
                            id="amount"
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="0.00"
                            step="0.01"
                        />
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
                    <Button onClick={handleAddBudget} disabled={loading || !title || !amount}>
                        {loading ? "Creating..." : "Create Budget"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}