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
import { clusterService } from "@/services/cluster"
import { useAuth } from "@/contexts/AuthProvider"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { successToast, errorToast } from "@/lib/toast"

interface Budget {
    id: string
    title: string
    tags: string[]
    note: string
    done: boolean
    type: "income" | "expense"
    amount: number
    arrActual: string[]
}

interface EditBudgetFormProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    budget: Budget | null
    clusterId: string
    projectId: string
}

// Format number with point as thousand separator (European style)
const formatNumberWithPoints = (num: string): string => {
    if (!num) return ""
    const parts = num.split(".")
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".")
    return parts.join(".")
}

// Parse formatted number back to plain number string
const parseNumberFromPoints = (formatted: string): string => {
    return formatted.replace(/\./g, "")
}

export const EditBudgetForm = ({ isOpen, onClose, onSuccess, budget, clusterId, projectId }: EditBudgetFormProps) => {
    const { user } = useAuth()
    const [title, setTitle] = useState("")
    const [note, setNote] = useState("")
    const [tagsInput, setTagsInput] = useState("")
    const [done, setDone] = useState(false)
    const [type, setType] = useState<"income" | "expense">("expense")
    const [amount, setAmount] = useState("")
    const [formattedAmount, setFormattedAmount] = useState("")
    const [loading, setLoading] = useState(false)

    // Reset form state when budget changes
    useEffect(() => {
        if (budget) {
            setTitle(budget.title)
            setNote(budget.note || "")
            setTagsInput(budget.tags.join(", "))
            setDone(budget.done)
            setType(budget.type)
            setAmount(budget.amount.toString())
            setFormattedAmount(formatNumberWithPoints(budget.amount.toString()))
        } else {
            setTitle("")
            setNote("")
            setTagsInput("")
            setDone(false)
            setType("expense")
            setAmount("")
            setFormattedAmount("")
        }
    }, [budget])

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const rawValue = e.target.value.replace(/\./g, "")
        setAmount(rawValue)
        setFormattedAmount(formatNumberWithPoints(rawValue))
    }

    const handleEditBudget = async () => {
        if (!budget) return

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

            await clusterService.updateBudget(budget.id, {
                title,
                note,
                tags: parsedTags.length > 0 ? parsedTags : undefined,
                done,
                type,
                amount: amountNum,
                updatedBy: user._id,
            })
            successToast("Budget updated", "Your changes have been saved")
            onSuccess()
        } catch (err: any) {
            const errorMessage = err?.response?.data?.error || "Failed to update budget"
            errorToast("Failed to update budget", errorMessage)
        } finally {
            setLoading(false)
        }
    }

    const handleClose = (open: boolean) => {
        if (!open) {
            setTitle("")
            setNote("")
            setTagsInput("")
            setDone(false)
            setType("expense")
            setAmount("")
            setFormattedAmount("")
            onClose()
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Edit Budget</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    {/* Type Segmented Control */}
                    <div>
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Entry Type</Label>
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

                    {/* Amount */}
                    <div>
                        <Label htmlFor="amount" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                            Amount
                        </Label>
                        <Input
                            id="amount"
                            type="text"
                            inputMode="numeric"
                            value={formattedAmount}
                            onChange={handleAmountChange}
                            placeholder="0.00"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 font-mono tabular-nums text-right"
                        />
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

                    {/* Note */}
                    <div>
                        <Label htmlFor="note" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                            Note
                        </Label>
                        <Textarea
                            id="note"
                            rows={3}
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="Optional context or memo..."
                            className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm placeholder:text-muted-foreground resize-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                        />
                    </div>

                    {/* Done Toggle */}
                    <div className="flex items-center justify-between gap-4 px-4 py-3 rounded-xl bg-muted border border-input">
                        <div>
                            <label htmlFor="done" className="block text-sm font-semibold text-foreground cursor-pointer">
                                Mark as settled
                            </label>
                            <p className="text-xs text-muted-foreground">
                                Toggle on once this transaction has cleared.
                            </p>
                        </div>
                        <button
                            id="done"
                            type="button"
                            role="switch"
                            aria-checked={done}
                            onClick={() => setDone(!done)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${done ? 'bg-primary' : 'bg-input'}`}
                        >
                            <span
                                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-background shadow ring-0 transition duration-200 ease-in-out ${done ? 'translate-x-5' : 'translate-x-0'}`}
                            />
                        </button>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={handleClose}>
                        Cancel
                    </Button>
                    <Button onClick={handleEditBudget} disabled={loading || !title || !amount}>
                        {loading ? "Saving..." : "Save Changes"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}