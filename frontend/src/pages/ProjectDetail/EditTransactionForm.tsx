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
import { transactionService } from "@/services/transaction"
import { useAuth } from "@/contexts/AuthProvider"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { successToast, errorToast } from "@/lib/toast"
import { formatNumber } from "@/utils/formatters"
import { userService, type User } from "@/services/user"
import { Search, X } from "lucide-react"

interface FormState {
    title: string
    note: string
    tags: string[]
    done: boolean
    type: "income" | "expense"
    amount: number
    amountPaid: number
    exDate: string
    assignedTo: string | null
}

interface TransactionItem {
    _id?: string
    title: string
    note?: string
    tags: string[]
    done: boolean
    type: "income" | "expense"
    amount: number
    amountPaid: number
    exDate: string
    project?: string
    cluster?: string | null
    assignedTo?: string | null
}

interface EditTransactionFormProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    transaction: TransactionItem | null
    projectId: string
}

const INITIAL_TAGS_SEPARATOR = ", "

const UserSearchDropdown = ({
    assignedTo,
    users,
    searchTerm,
    onSearchChange,
    onSelectUser,
    onRemoveUser,
    isOpen,
    setIsOpen
}: {
    assignedTo: string | null
    users: User[]
    searchTerm: string
    onSearchChange: (term: string) => void
    onSelectUser: (userId: string) => void
    onRemoveUser: () => void
    isOpen: boolean
    setIsOpen: (open: boolean) => void
}) => {
    const filteredUsers = users.filter(user =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.fullname && user.fullname.toLowerCase().includes(searchTerm.toLowerCase()))
    )

    const selectedUser = users.find(u => u._id === assignedTo)

    return (
        <div className="relative user-search-container" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2">
                {selectedUser ? (
                    <div className="flex items-center gap-2 w-full">
                        <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">{selectedUser.username}</div>
                        </div>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation()
                                onRemoveUser()
                            }}
                            className="p-1 hover:bg-muted rounded-full transition-colors"
                        >
                            <X className="h-4 w-4 text-muted-foreground" />
                        </button>
                    </div>
                ) : (
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => {
                                onSearchChange(e.target.value)
                                setIsOpen(true)
                            }}
                            onFocus={() => setIsOpen(true)}
                            placeholder="Select assignee..."
                            className="pl-9 w-full"
                        />
                    </div>
                )}
            </div>

            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-xl shadow-lg max-h-64 overflow-auto py-1">
                    {filteredUsers.length === 0 ? (
                        <div className="px-4 py-3 text-center text-sm text-muted-foreground">
                            No users found
                        </div>
                    ) : (
                        filteredUsers.map(user => (
                            <button
                                key={user._id}
                                type="button"
                                onClick={() => {
                                    onSelectUser(user._id)
                                    setIsOpen(false)
                                    onSearchChange("")
                                }}
                                className="w-full flex items-center gap-3 px-4 py-2 hover:bg-accent hover:text-accent-foreground transition-colors"
                            >
                                <div className="flex-1 min-w-0 text-left">
                                    <div className="text-sm font-medium truncate">{user.username}</div>
                                </div>
                            </button>
                        ))
                    )}
                </div>
            )}
        </div>
    )
}

export const EditTransactionForm = ({ isOpen, onClose, onSuccess, transaction, projectId }: EditTransactionFormProps) => {
    const { user } = useAuth()
    const [formState, setFormState] = useState<FormState>({
        title: "",
        note: "",
        tags: [],
        done: false,
        type: "expense",
        amount: 0,
        amountPaid: 0,
        exDate: "",
        assignedTo: null,
    })
    const [formattedAmount, setFormattedAmount] = useState("")
    const [loading, setLoading] = useState(false)
    const [users, setUsers] = useState<User[]>([])
    const [searchUserTerm, setSearchUserTerm] = useState("")
    const [showUserDropdown, setShowUserDropdown] = useState(false)

    useEffect(() => {
        if (isOpen) {
            const fetchUsers = async () => {
                try {
                    const usersData = await userService.fetchUsers()
                    setUsers(Array.isArray(usersData) ? usersData : ((usersData as any).data || []))
                } catch (error) {
                    console.error("Failed to fetch users:", error)
                    setUsers([])
                }
            }
            fetchUsers()
        }
    }, [isOpen])

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement
            if (!target.closest('.user-search-container')) {
                setShowUserDropdown(false)
            }
        }

        if (showUserDropdown) {
            document.addEventListener('mousedown', handleClickOutside)
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [showUserDropdown])

    useEffect(() => {
        if (transaction && transaction._id) {
            // Edit mode - load existing transaction data
            setFormState({
                title: transaction.title,
                note: transaction.note || "",
                tags: transaction.tags,
                done: transaction.done,
                type: transaction.type,
                amount: transaction.amount,
                amountPaid: transaction.amountPaid || 0,
                exDate: transaction.exDate.split("T")[0],
                assignedTo: transaction.assignedTo || null,
            })
            setFormattedAmount(formatNumber(transaction.amount))
        } else {
            // Create mode - initialize with defaults
            setFormState({
                title: "",
                note: "",
                tags: [],
                done: false,
                type: "expense",
                amount: 0,
                amountPaid: 0,
                exDate: new Date().toISOString().split("T")[0],
                assignedTo: null,
            })
            setFormattedAmount("")
        }
    }, [transaction])

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const rawValue = e.target.value.replace(/\./g, "")
        setFormattedAmount(formatNumber(parseFloat(rawValue) || 0))
    }

    const handleEditTransaction = async () => {
        setLoading(true)

        try {
            if (!user) {
                errorToast("User not authenticated", "Please log in again")
                return
            }

            const amountNum = parseFloat(formattedAmount.replace(/\./g, ""))
            if (isNaN(amountNum)) {
                errorToast("Invalid amount", "Please enter a valid number")
                return
            }

            const exDateIso = formState.exDate ? new Date(formState.exDate).toISOString() : undefined

            if (transaction && transaction._id) {
                // Edit existing transaction
                await transactionService.updateTransaction(transaction._id, {
                    title: formState.title,
                    note: formState.note,
                    tags: formState.tags.length > 0 ? formState.tags : undefined,
                    done: formState.done,
                    type: formState.type,
                    amount: amountNum,
                    amountPaid: formState.amountPaid,
                    exDate: exDateIso,
                    assignedTo: formState.assignedTo,
                    updatedBy: user._id,
                })
                successToast("Transaction updated", "Your changes have been saved")
            } else {
                // Create new transaction
                await transactionService.createTransaction({
                    title: formState.title,
                    note: formState.note,
                    tags: formState.tags.length > 0 ? formState.tags : undefined,
                    type: formState.type,
                    amount: amountNum,
                    amountPaid: formState.amountPaid,
                    project: projectId,
                    assignedTo: formState.assignedTo,
                    exDate: exDateIso!,
                    updatedBy: user._id,
                })
                successToast("Transaction created", "The transaction has been added")
            }
            onSuccess()
        } catch (err) {
            errorToast("Failed to save", "Please try again")
        } finally {
            setLoading(false)
        }
    }

    const handleClose = (open: boolean) => {
        if (!open) {
            setFormState({
                title: "",
                note: "",
                tags: [],
                done: false,
                type: "expense",
                amount: 0,
                amountPaid: 0,
                exDate: new Date().toISOString().split("T")[0],
                assignedTo: null,
            })
            setFormattedAmount("")
            setSearchUserTerm("")
            setShowUserDropdown(false)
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
                    <DialogTitle>{transaction && transaction._id ? "Edit Transaction" : "New Transaction"}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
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
                            aria-checked={formState.done}
                            onClick={() => handleChange("done", !formState.done)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${formState.done ? 'bg-primary' : 'bg-input'}`}
                        >
                            <span
                                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-background shadow ring-0 transition duration-200 ease-in-out ${formState.done ? 'translate-x-5' : 'translate-x-0'}`}
                            />
                        </button>
                    </div>
                    <hr className="border-border" />

                    <div>
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Entry Type</Label>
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

                    <div>
                        <Label htmlFor="title" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                            Title *
                        </Label>
                        <Input
                            id="title"
                            type="text"
                            value={formState.title}
                            onChange={(e) => handleChange("title", e.target.value)}
                            placeholder="e.g: pettycash"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                        />
                    </div>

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

                    <div>
                        <Label htmlFor="note" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                            Note
                        </Label>
                        <Textarea
                            id="note"
                            rows={3}
                            value={formState.note}
                            onChange={(e) => handleChange("note", e.target.value)}
                            placeholder="Optional context or memo..."
                            className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm placeholder:text-muted-foreground resize-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                        />
                    </div>

                    <div>
                        <Label htmlFor="exDate" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                            Date
                        </Label>
                        <Input
                            id="exDate"
                            type="date"
                            value={formState.exDate}
                            onChange={(e) => handleChange("exDate", e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                        />
                    </div>

                    <hr className="border-border" />

                    <div>
                        <Label htmlFor="assignedTo" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                            Assign to
                        </Label>
                        <UserSearchDropdown
                            assignedTo={formState.assignedTo}
                            users={users}
                            searchTerm={searchUserTerm}
                            onSearchChange={setSearchUserTerm}
                            onSelectUser={(userId) => handleChange("assignedTo", userId)}
                            onRemoveUser={() => handleChange("assignedTo", null)}
                            isOpen={showUserDropdown}
                            setIsOpen={setShowUserDropdown}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={handleCancel}>
                        Cancel
                    </Button>
                    <Button onClick={handleEditTransaction} disabled={loading || !formState.title}>
                        {loading ? "Saving..." : "Save Changes"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
