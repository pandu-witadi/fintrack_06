import { useState, useEffect, useRef } from "react"
import { useParams, useNavigate, useSearchParams } from "react-router-dom"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Save, Trash2, Search, X, ChevronDown, Check } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { formatNumber } from "@/utils/formatters"
import { transactionService } from "@/services/transaction"
import { userService, type User } from "@/services/user"
import { actualService } from "@/services/actual"
import { useAuth } from "@/contexts/AuthProvider"
import { successToast, errorToast } from "@/lib/toast"
import { DoneBadge } from "@/components/DoneBadge"
import { TypeBadge } from "@/components/TypeBadge"
import { formatDate } from "@/utils/formatters"
import { Table, TableBody, TableCell, TableRow, TableHead, TableHeader } from "@/components/ui/table"

interface BankInfo {
    _id?: string;
    bank: string;
    accountNo: string;
    name: string;
}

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
    bankEntryId?: string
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

const BankEntryDropdown = ({
    bankEntries,
    selectedEntryId,
    onSelectEntry,
}: {
    bankEntries: BankInfo[]
    selectedEntryId?: string
    onSelectEntry: (entryId: string) => void
}) => {
    const [isOpen, setIsOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    const selectedEntry = bankEntries.find(e => e._id === selectedEntryId)

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    return (
        <div className="relative" ref={dropdownRef} onClick={(e) => e.stopPropagation()}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/15"
            >
                {bankEntries.length === 0 ? (
                    <span className="text-muted-foreground italic">No bank entries available</span>
                ) : selectedEntry ? (
                    <div className="flex items-center gap-2 truncate">
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                                <span className="font-medium truncate">{selectedEntry.bank}</span>
                                <span className="text-muted-foreground text-xs">{selectedEntry.accountNo}</span>
                            </div>
                            <div className="text-xs text-muted-foreground truncate">{selectedEntry.name}</div>
                        </div>
                        <Check className="h-4 w-4 text-green-600" />
                    </div>
                ) : (
                    <span className="text-muted-foreground">Select bank entry...</span>
                )}
                <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>

            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-xl shadow-lg max-h-64 overflow-auto py-1">
                    {bankEntries.length === 0 ? (
                        <div className="px-4 py-3 text-center text-sm text-muted-foreground">
                            No bank entries available for this user
                        </div>
                    ) : (
                        bankEntries.map(entry => (
                            <button
                                key={entry._id}
                                type="button"
                                onClick={() => {
                                    onSelectEntry(entry._id!)
                                    setIsOpen(false)
                                }}
                                className="w-full flex items-center gap-3 px-4 py-2 hover:bg-accent hover:text-accent-foreground transition-colors"
                            >
                                <div className="flex-1 min-w-0 text-left">
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-sm font-medium truncate">{entry.bank}</span>
                                        <span className="text-muted-foreground text-xs">{entry.accountNo}</span>
                                    </div>
                                    <div className="text-xs text-muted-foreground truncate">{entry.name}</div>
                                </div>
                            </button>
                        ))
                    )}
                </div>
            )}
        </div>
    )
}

export const TransactionViewEdit = () => {
    const { id: projectId, transactionId } = useParams<{ id: string; transactionId: string }>()
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const { user } = useAuth()

    const [formState, setFormState] = useState<FormState>({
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
    const [formattedAmount, setFormattedAmount] = useState("0")
    const [loading, setLoading] = useState(false)
    const [users, setUsers] = useState<User[]>([])
    const [selectedBankEntries, setSelectedBankEntries] = useState<Record<string, BankInfo[]>>({})
    const [selectedBankEntryId, setSelectedBankEntryId] = useState<string | undefined>(undefined)
    const [searchUserTerm, setSearchUserTerm] = useState("")
    const [showUserDropdown, setShowUserDropdown] = useState(false)
    const [actuals, setActuals] = useState<any[]>([])
    const [isLoadingActuals, setIsLoadingActuals] = useState(false)
    const [transactionArrActual, setTransactionArrActual] = useState<string[]>([])
    const [selectedActualIds, setSelectedActualIds] = useState<Set<string>>(new Set<string>())

    // Toggle single actual selection
    const toggleSelectActual = (actualId: string) => {
        const newSet = new Set(selectedActualIds)
        newSet.has(actualId) ? newSet.delete(actualId) : newSet.add(actualId)
        setSelectedActualIds(newSet)
    }

    // Toggle select all
    const toggleSelectAll = () => {
        if (selectedActualIds.size === actuals.length) {
            setSelectedActualIds(new Set<string>())
        } else {
            setSelectedActualIds(new Set(actuals.map(a => a._id)))
        }
    }

    // Calculate total from selected actuals
    const selectedActuals = actuals.filter(a => selectedActualIds.has(a._id))
    const selectedTotal = selectedActuals.reduce((sum, a) => sum + a.amount, 0)

    useEffect(() => {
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
    }, [])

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

    const isCreateMode = transactionId === 'new';

    useEffect(() => {
        if (!isCreateMode && transactionId) {
            fetchActuals()
        }
    }, [transactionId, isCreateMode])

    useEffect(() => {
        if (!isCreateMode) {
            fetchTransactionData()
        }
    }, [isCreateMode])

    const fetchTransactionData = async () => {
        try {
            const response = await fetch(import.meta.env.VITE_API_URL + `/api/transactions/${transactionId}`)
            const data = await response.json()
            if (data._id) {
                setFormState({
                    title: data.title,
                    note: data.note || "",
                    tags: data.tags,
                    done: data.done,
                    type: data.type,
                    amount: data.amount,
                    amountPaid: data.amountPaid || 0,
                    exDate: data.exDate.split("T")[0],
                    assignedTo: data.assignedTo || null,
                })
                setFormattedAmount(formatNumber(data.amount))
                
                // Set bank entries for assigned user
                if (data.assignedTo && data.assignedToUser) {
                    setSelectedBankEntries(prev => ({
                        ...prev,
                        [data.assignedTo!]: data.assignedToUser.bankInfo || []
                    }))
                    // Auto-select the bank entry if bankEntryId exists
                    if (data.bankEntryId) {
                        setSelectedBankEntryId(data.bankEntryId)
                    }
                }
            }
        } catch (error) {
            console.error("Failed to fetch transaction:", error)
        }
    }

    const handleUserSelect = (userId: string) => {
        handleChange("assignedTo", userId)
        // Clear bank entry selection when user changes
        setSelectedBankEntryId(undefined)
        // If we have the user's bank info (from API), use it; otherwise fetch separately
        const user = users.find(u => u._id === userId)
        if (user && user.bankInfo) {
            setSelectedBankEntries(prev => ({
                ...prev,
                [userId]: user.bankInfo as BankInfo[]
            }))
        }
    }

    const fetchActuals = async () => {
        if (!transactionId) return
        try {
            setIsLoadingActuals(true)
            // Fetch actuals connected to this transaction
            const actualsData = await actualService.fetchActualsByTransaction(transactionId)
            setActuals(actualsData)
            
            // Also fetch the transaction to get arrActual
            const response = await fetch(import.meta.env.VITE_API_URL + `/api/transactions/${transactionId}`)
            const data = await response.json()
            if (data.arrActual) {
                setTransactionArrActual(data.arrActual)
            }
        } catch (error) {
            console.error("Failed to fetch actuals:", error)
            setActuals([])
        } finally {
            setIsLoadingActuals(false)
        }
    }

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const rawValue = e.target.value.replace(/\./g, "")
        setFormattedAmount(formatNumber(parseFloat(rawValue) || 0))
    }

    const handleSave = async () => {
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

            if (amountNum < 0) {
                errorToast("Invalid amount", "Amount must be greater than or equal to zero")
                return
            }

            if (!formState.title) {
                errorToast("Missing title", "Please enter a transaction title")
                return
            }

            const exDateIso = formState.exDate ? new Date(formState.exDate).toISOString() : undefined

            if (!isCreateMode) {
                // Edit existing transaction
                await transactionService.updateTransaction(transactionId!, {
                    title: formState.title,
                    note: formState.note,
                    tags: formState.tags.length > 0 ? formState.tags : undefined,
                    done: formState.done,
                    type: formState.type,
                    amount: amountNum,
                    amountPaid: formState.amountPaid,
                    bankEntryId: selectedBankEntryId,
                    exDate: exDateIso,
                    assignedTo: formState.assignedTo,
                    updatedBy: user._id,
                })
                successToast("Transaction updated", "Your changes have been saved")
            } else {
                // Create new transaction
                if (!projectId) {
                    errorToast("Missing project", "Project ID is required")
                    return
                }

                // exDate must be provided for create, use formState.exDate (always set)
                const createExDate = formState.exDate ? new Date(formState.exDate).toISOString() : undefined
                await transactionService.createTransaction({
                    title: formState.title,
                    note: formState.note,
                    tags: formState.tags.length > 0 ? formState.tags : undefined,
                    type: formState.type,
                    amount: amountNum,
                    amountPaid: formState.amountPaid,
                    project: projectId,
                    assignedTo: formState.assignedTo,
                    bankEntryId: selectedBankEntryId,
                    exDate: createExDate!,
                    updatedBy: user._id,
                })
                successToast("Transaction created", "The transaction has been added")

                // Navigate back to the project, preserving original tab and other query params
                const tab = searchParams.get("tab") || "transaction"
                navigate(`/projects/${projectId}?tab=${tab}`)
            }
        } catch (err) {
            errorToast("Failed to save", "Please try again")
        } finally {
            setLoading(false)
        }
    }

    const handleCancel = () => {
        if (isCreateMode) {
            // When creating new transaction, go back to the tab we came from
            const tab = searchParams.get("tab") || "transaction"
            navigate(`/projects/${projectId}?tab=${tab}`)
        } else {
            // When editing existing transaction, go back one page
            navigate(-1)
        }
    }

    const handleChange = (field: keyof FormState, value: any) => {
        setFormState(prev => ({ ...prev, [field]: value }))
    }

    const handleTagsChange = (tags: string[]) => {
        setFormState(prev => ({ ...prev, tags }))
    }

    // Get bank entries for the selected user
    const bankEntriesForSelectedUser = formState.assignedTo 
        ? (selectedBankEntries[formState.assignedTo] || []) 
        : []

    // Get display text for selected bank entry
    const getSelectedBankEntryDisplay = () => {
        if (!selectedBankEntryId) return "—"
        const entry = bankEntriesForSelectedUser.find(e => e._id === selectedBankEntryId)
        if (!entry) return "—"
        return `${entry.bank} • ${entry.accountNo} • ${entry.name}`
    }

    const handleRemoveActual = async (actualId: string) => {
        try {
            if (!transactionId) return
            
            // Remove actual from transaction's arrActual
            const updatedArrActual = transactionArrActual.filter(id => id !== actualId)
            await transactionService.updateTransaction(transactionId, {
                arrActual: updatedArrActual,
                updatedBy: user?._id || ""
            })
            
            // Remove from local state
            setTransactionArrActual(updatedArrActual)
            setActuals(prev => prev.filter(a => a._id !== actualId))
            successToast("Actual removed", "The actual has been removed from this transaction")
        } catch (error) {
            console.error("Failed to remove actual:", error)
            errorToast("Failed to remove", "Please try again")
        }
    }

    return (
        <div className="p-4">
            <Card>
                <CardContent className="p-0">
                    {/* Header */}
                    <div className="bg-card border-b border-border">
                        <div className="max-w-5xl mx-auto px-6 py-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-8 w-8 rounded-full flex-shrink-0"
                                        onClick={handleCancel}
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                    </Button>
                                    <h1 className="text-lg font-bold text-card-foreground">
                                        {isCreateMode ? "New Transaction" : "Edit Transaction"}
                                    </h1>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" onClick={handleCancel}>
                                        Cancel
                                    </Button>
                                    <Button onClick={handleSave} disabled={loading} className="ml-2">
                                        {loading ? "Saving..." : <><Save className="h-4 w-4 mr-2" />Save Changes</>}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Main Content - 2:3 Split (increased by 25%) */}
                    <div className="flex max-w-7xl mx-auto">
                        {/* Left Column (1/2) */}
                        <div className="w-1/2 p-6 border-r border-border">
                            <div className="space-y-6">
                                {/* Mark as Settled - moved from bottom */}
                                <div className="mb-6">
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
                            </div>
                            <hr className="border-border mb-6" />

                            <div>
                                <Label className="text-xs font-semibold tracking-wider text-muted-foreground mb-2">Entry Type</Label>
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
                                <Label htmlFor="title" className="text-xs font-semibold tracking-wider text-muted-foreground mb-1.5">
                                    Title *
                                </Label>
                                <Input
                                    id="title"
                                    type="text"
                                    value={formState.title}
                                    onChange={(e) => handleChange("title", e.target.value)}
                                    placeholder="e.g., pettycash"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                                />
                            </div>

                            <div>
                                <Label htmlFor="amount" className="text-xs font-semibold tracking-wider text-muted-foreground mb-1.5">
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
                                <Label htmlFor="amountPaid" className="text-xs font-semibold tracking-wider text-muted-foreground mb-1.5">
                                    Amount Paid
                                </Label>
                                <Input
                                    id="amountPaid"
                                    type="text"
                                    inputMode="numeric"
                                    value={formState.amountPaid > 0 ? formatNumber(formState.amountPaid) : ""}
                                    onChange={(e) => {
                                        const rawValue = e.target.value.replace(/\./g, "")
                                        const amount = parseFloat(rawValue) || 0
                                        handleChange("amountPaid", amount)
                                    }}
                                    placeholder="0.00"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 font-mono tabular-nums text-right"
                                />
                            </div>

                            <div>
                                <Label htmlFor="tags" className="text-xs font-semibold tracking-wider text-muted-foreground mb-1.5">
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
                                <Label htmlFor="note" className="text-xs font-semibold tracking-wider text-muted-foreground mb-1.5">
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
                                <Label htmlFor="exDate" className="text-xs font-semibold tracking-wider text-muted-foreground mb-1.5">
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

                            {/* Transaction Details - only for existing transaction */}
                            {!isCreateMode && (
                                <>
                                    <hr className="border-border my-6" />
                                    <div className="pt-6 border-t">
                                        <h2 className="text-sm font-semibold mb-3 text-muted-foreground">Transaction Details</h2>
                                        <div className="grid grid-cols-2 gap-4 p-4 rounded-lg border bg-muted/30">
                                            <div>
                                                <span className="text-xs text-muted-foreground block">ID</span>
                                                <span className="text-sm font-mono">{transactionId}</span>
                                            </div>
                                            <div>
                                                <span className="text-xs text-muted-foreground block">Created</span>
                                                <span className="text-sm">{new Date().toLocaleDateString()}</span>
                                            </div>
                                            <div>
                                                <span className="text-xs text-muted-foreground block">Status</span>
                                                <div className="flex items-center gap-1 mt-1">
                                                    <TypeBadge type={formState.type} />
                                                    <DoneBadge done={formState.done} />
                                                </div>
                                            </div>
                                            <div>
                                                <span className="text-xs text-muted-foreground block">Amount</span>
                                                <span className="text-sm font-medium">{formatNumber(formState.amount)}</span>
                                            </div>
                                            <div>
                                                <span className="text-xs text-muted-foreground block">Date</span>
                                                <span className="text-sm">{formatDate(formState.exDate)}</span>
                                            </div>
                                            <div>
                                                <span className="text-xs text-muted-foreground block">Assignee</span>
                                                <span className="text-sm">{formState.assignedTo ? users.find(u => u._id === formState.assignedTo)?.username || "—" : "—"}</span>
                                            </div>
                                            {formState.assignedTo && selectedBankEntryId && bankEntriesForSelectedUser.length > 0 && (
                                                <div>
                                                    <span className="text-xs text-muted-foreground block">Bank Entry</span>
                                                    <span className="text-sm font-medium">{getSelectedBankEntryDisplay()}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                            </div>
                        </div>

                        {/* Right Column (3/4) - Assign to + Connected Actuals */}
                        <div className="w-3/4 p-6">
                            <div className="h-full space-y-6">
                                <div>
                                    <Label htmlFor="assignedToRight" className="text-xs font-semibold tracking-wider text-muted-foreground mb-1.5">
                                        Assign to
                                    </Label>
                                    <UserSearchDropdown
                                        assignedTo={formState.assignedTo}
                                        users={users}
                                        searchTerm={searchUserTerm}
                                        onSearchChange={setSearchUserTerm}
                                        onSelectUser={handleUserSelect}
                                        onRemoveUser={() => {
                                            handleChange("assignedTo", null)
                                            setSelectedBankEntryId(undefined)
                                        }}
                                        isOpen={showUserDropdown}
                                        setIsOpen={setShowUserDropdown}
                                    />
                                    {/* Bank Entry Dropdown - only show when user is assigned */}
                                    {formState.assignedTo && (
                                        <div className="mt-3">
                                            <Label htmlFor="bankEntry" className="text-xs font-semibold tracking-wider text-muted-foreground mb-1.5">
                                                Bank Entry
                                            </Label>
                                            <BankEntryDropdown
                                                bankEntries={selectedBankEntries[formState.assignedTo] || []}
                                                selectedEntryId={selectedBankEntryId}
                                                onSelectEntry={(entryId) => {
                                                    setSelectedBankEntryId(entryId)
                                                    handleChange("bankEntryId", entryId)
                                                }}
                                            />
                                        </div>
                                    )}
                                </div>

                                <hr className="border-border" />

                                <div className="flex items-center justify-between mb-3">
                                    <h2 className="text-sm font-semibold text-muted-foreground">Connected Actuals</h2>
                                    <span className="text-xs text-muted-foreground">
                                        {actuals.length} actual(s) - Total: {formatNumber(selectedTotal)}
                                    </span>
                                </div>
                                {isLoadingActuals ? (
                                            <div className="py-8 text-center text-muted-foreground">Loading actuals...</div>
                                        ) : (
                                            <div className="rounded-lg border overflow-hidden">
                                                <Table>
                                                    <TableHeader>
                                                        <TableRow>
                                                            <TableHead className="px-4 py-2 bg-muted/50 w-10">
                                                                 <input
                                                                     type="checkbox"
                                                                     className="rounded border-gray-300 text-primary focus:ring-primary"
                                                                     checked={actuals.length > 0 && selectedActualIds.size === actuals.length}
                                                                     onChange={toggleSelectAll}
                                                                 />
                                                             </TableHead>
                                                             <TableHead className="px-4 py-2 bg-muted/50">Title</TableHead>
                                                            <TableHead className="px-4 py-2 bg-muted/50 text-right">Amount</TableHead>
                                                            <TableHead className="px-4 py-2 bg-muted/50 text-center">Type</TableHead>
                                                            <TableHead className="px-4 py-2 bg-muted/50 text-center">Date</TableHead>
                                                            <TableHead className="px-4 py-2 bg-muted/50 text-center">Action</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {actuals.length === 0 ? (
                                                            <TableRow>
                                                                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                                                                    No actuals connected to this transaction
                                                                </TableCell>
                                                            </TableRow>
                                                        ) : (
                                                            actuals.map((actual) => (
                                                                <TableRow key={actual._id} className="hover:bg-muted/30">
                                                                    <TableCell className="px-4 py-3 text-center">
                                                                 <input
                                                                     type="checkbox"
                                                                     className="rounded border-gray-300 text-primary focus:ring-primary"
                                                                     checked={selectedActualIds.has(actual._id)}
                                                                     onChange={() => toggleSelectActual(actual._id)}
                                                                 />
                                                             </TableCell>
                                                             <TableCell className="px-4 py-3 font-medium">{actual.title}</TableCell>
                                                                    <TableCell className="px-4 py-3 text-right font-medium">{formatNumber(actual.amount)}</TableCell>
                                                                    <TableCell className="px-4 py-3 text-center">
                                                                        <TypeBadge type={actual.type} />
                                                                    </TableCell>
                                                                    <TableCell className="px-4 py-3 text-center text-sm text-muted-foreground">
                                                                        {formatDate(actual.exDate)}
                                                                    </TableCell>
                                                                    <TableCell className="px-4 py-3 text-center">
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                                            onClick={() => handleRemoveActual(actual._id)}
                                                                        >
                                                                            <Trash2 className="h-4 w-4" />
                                                                        </Button>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        )}
                            </div>
                        </div>
                    </div>
                    </CardContent>
            </Card>
        </div>
    )
}

export default TransactionViewEdit
