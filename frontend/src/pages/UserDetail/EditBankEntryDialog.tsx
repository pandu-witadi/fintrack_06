import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import type { AddBankEntryRequest } from "@/services/user"

interface EditBankEntryDialogProps {
    isOpen: boolean
    onClose: () => void
    form: AddBankEntryRequest & { _id?: string }
    setForm: (form: AddBankEntryRequest & { _id?: string }) => void
    error: string | null
    onSubmit: () => void
    onDelete?: () => void
    isEditing: boolean
}

export const EditBankEntryDialog = ({ isOpen, onClose, form, setForm, error, onSubmit, onDelete, isEditing }: EditBankEntryDialogProps) => {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{isEditing ? "Edit Bank Entry" : "Add Bank Entry"}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    {error && (
                        <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                            {error}
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="bank">Bank Name</Label>
                        <Input
                            id="bank"
                            value={form.bank}
                            onChange={(e) => setForm({ ...form, bank: e.target.value })}
                            placeholder="e.g., BCA, Mandiri"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="accountNo">Account Number</Label>
                        <Input
                            id="accountNo"
                            value={form.accountNo}
                            onChange={(e) => setForm({ ...form, accountNo: e.target.value })}
                            placeholder="Enter account number"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="accountName">Account Holder Name</Label>
                        <Input
                            id="accountName"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            placeholder="Enter account holder name"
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
                    <Button onClick={onSubmit} disabled={!form.bank || !form.accountNo || !form.name}>
                        {isEditing ? "Update" : "Add"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}