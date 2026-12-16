import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { TrendingUp, TrendingDown } from "lucide-react"
import type { UpdateDepositRequest } from "@/services/user"

interface EditDepositDialogProps {
    isOpen: boolean
    onClose: () => void
    form: UpdateDepositRequest
    setForm: (form: UpdateDepositRequest) => void
    error: string | null
    onSubmit: () => void
    onDelete?: () => void
    isEditing: boolean
}

export const EditDepositDialog = ({ isOpen, onClose, form, setForm, error, onSubmit, onDelete, isEditing }: EditDepositDialogProps) => {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{isEditing ? "Edit Deposit Entry" : "Add Deposit"}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    {error && (
                        <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                            {error}
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="sign">Transaction Type</Label>
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant={form.sign === "+" ? "default" : "outline"}
                                onClick={() => setForm({ ...form, sign: "+" })}
                                className="flex-1"
                            >
                                <TrendingUp className="w-4 h-4 mr-2" />
                                Deposit (+)
                            </Button>
                            <Button
                                type="button"
                                variant={form.sign === "-" ? "default" : "outline"}
                                onClick={() => setForm({ ...form, sign: "-" })}
                                className="flex-1"
                            >
                                <TrendingDown className="w-4 h-4 mr-2" />
                                Withdrawal (-)
                            </Button>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="amount">Amount</Label>
                        <Input
                            id="amount"
                            type="number"
                            min="0"
                            step="1000"
                            value={form.amount || ""}
                            onChange={(e) => setForm({ ...form, amount: parseFloat(e.target.value) || 0 })}
                            placeholder="Enter amount"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="date">Date</Label>
                        <Input
                            id="date"
                            type="date"
                            lang="ko"
                            value={form.date || ""}
                            onChange={(e) => setForm({ ...form, date: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="note">Note (optional)</Label>
                        <Textarea
                            id="note"
                            value={form.note || ""}
                            onChange={(e) => setForm({ ...form, note: e.target.value })}
                            placeholder="Enter a note for this transaction"
                            rows={3}
                        />
                    </div>
                </div>
                <DialogFooter className="gap-2">
                    {isEditing && onDelete && (
                        <Button variant="destructive" onClick={onDelete}>
                            Delete
                        </Button>
                    )}
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={onSubmit} disabled={!form.amount}>
                        {isEditing ? "Update Deposit" : "Add Deposit"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}