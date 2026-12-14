import { useState, useEffect, useMemo } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { formatDate, formatNumber } from "@/utils/formatters"
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from "@/components/ui/table"
import { userService, type BankInfo, type DepositDetail, type AddDepositRequest, type UpdateDepositRequest, type AddBankEntryRequest, type BankEntryRequest } from "@/services/user"
import {
    ArrowLeft,
    User as UserIcon,
    Calendar,
    Banknote,
    Plus,
    MoreHorizontal,
    TrendingUp,
    TrendingDown,
    ArrowRight,
    Wallet,
    AlertCircle,
    Edit,
    Trash2,
    Eye,
    EyeOff,
    Pencil,
} from "lucide-react"

interface User {
    _id: string
    username: string
    email: string
    fullname?: string
    role: string
    type: "indv" | "corp" | "govt" | "other"
    bankInfo?: BankInfo[]
    deposit?: {
        total?: number
        detail?: DepositDetail[]
    }
    createdAt: string
}

const titleCase = (value = "") => String(value).charAt(0).toUpperCase() + String(value).slice(1)

const initials = (name = "") =>
    name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("") || "U"

const currency = (value = 0) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value) || 0)

export const UserDetail = () => {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const [showDepositDialog, setShowDepositDialog] = useState(false)
    const [depositForm, setDepositForm] = useState<AddDepositRequest>({
        sign: "+",
        amount: 0,
        note: "",
        date: new Date().toISOString().split("T")[0],
    })
    const [depositError, setDepositError] = useState<string | null>(null)
    const [showBankDialog, setShowBankDialog] = useState(false)
    const [bankForm, setBankForm] = useState<AddBankEntryRequest>({
        bank: "",
        accountNo: "",
        name: "",
    })
    const [bankError, setBankError] = useState<string | null>(null)
    const [showEditDepositDialog, setShowEditDepositDialog] = useState(false)
    const [editingDeposit, setEditingDeposit] = useState<DepositDetail | null>(null)
    const [editDepositForm, setEditDepositForm] = useState<UpdateDepositRequest>({
        sign: "+",
        amount: 0,
        note: "",
        date: new Date().toISOString().split("T")[0],
    })
    const [editDepositError, setEditDepositError] = useState<string | null>(null)
    const [showEditAccountDialog, setShowEditAccountDialog] = useState(false)
    const [editAccountForm, setEditAccountForm] = useState({
        fullname: user?.fullname || "",
        username: user?.username || "",
        email: user?.email || "",
        role: user?.role || "",
        type: user?.type || "indv",
    })
    const [editAccountError, setEditAccountError] = useState<string | null>(null)
    const [showPassword, setShowPassword] = useState(false)
    const [newPassword, setNewPassword] = useState("")
    const [showEditBankDialog, setShowEditBankDialog] = useState(false)
    const [editingBankEntry, setEditingBankEntry] = useState<BankInfo | null>(null)
    const [editBankForm, setEditBankForm] = useState<AddBankEntryRequest & { _id?: string }>({
        bank: "",
        accountNo: "",
        name: "",
    })
    const [editBankError, setEditBankError] = useState<string | null>(null)

    useEffect(() => {
        if (id) {
            fetchUser()
        }
    }, [id])

    const fetchUser = async () => {
        setLoading(true)
        try {
            const userData = await userService.fetchUserById(id!)
            setUser(userData)
        } catch (err) {
            // eslint-disable-next-line no-console
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const handleAddDeposit = async () => {
        if (!id || !user) return

        setLoading(true)
        setDepositError(null)
        try {
            const updatedUser = await userService.addDeposit(id, depositForm)
            setUser(updatedUser)
            setShowDepositDialog(false)
            setDepositForm({
                sign: "+",
                amount: 0,
                note: "",
                date: new Date().toISOString().split("T")[0],
            })
        } catch (err) {
            setDepositError("Failed to add deposit. Please try again.")
            // eslint-disable-next-line no-console
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const closeDepositDialog = () => {
        setShowDepositDialog(false)
        setDepositError(null)
    }

    const openEditDeposit = (deposit: DepositDetail) => {
        setEditingDeposit(deposit)
        setEditDepositForm({
            sign: deposit.sign || "+",
            amount: deposit.amount || 0,
            note: deposit.note || "",
            date: deposit.date ? deposit.date.split("T")[0] : new Date().toISOString().split("T")[0],
        })
        setShowEditDepositDialog(true)
    }

    const closeEditDepositDialog = () => {
        setShowEditDepositDialog(false)
        setEditDepositError(null)
        setEditingDeposit(null)
    }

    const openEditAccount = () => {
        setEditAccountForm({
            fullname: user?.fullname || "",
            username: user?.username || "",
            email: user?.email || "",
            role: user?.role || "",
            type: user?.type || "indv",
        })
        setNewPassword("")
        setShowPassword(false)
        setShowEditAccountDialog(true)
    }

    const closeEditAccountDialog = () => {
        setShowEditAccountDialog(false)
        setEditAccountError(null)
        setNewPassword("")
        setShowPassword(false)
    }

    const handleUpdateAccount = async () => {
        if (!id || !user) return

        setLoading(true)
        setEditAccountError(null)
        try {
            const updateData: Partial<User> = {
                fullname: editAccountForm.fullname,
                username: editAccountForm.username,
                email: editAccountForm.email,
                role: editAccountForm.role,
                type: editAccountForm.type as "indv" | "corp" | "govt" | "other",
            }
            if (newPassword.trim()) {
                updateData.password = newPassword.trim()
            }
            const updatedUser = await userService.updateUser(id, updateData)
            setUser(updatedUser)
            setShowEditAccountDialog(false)
        } catch (err) {
            setEditAccountError("Failed to update account. Please try again.")
            // eslint-disable-next-line no-console
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const handleUpdateDeposit = async () => {
        if (!id || !user || !editingDeposit) return

        setLoading(true)
        setEditDepositError(null)
        try {
            const updatedUser = await userService.updateDeposit(id, editingDeposit._id!, editDepositForm)
            setUser(updatedUser)
            setShowEditDepositDialog(false)
            setEditingDeposit(null)
            setEditDepositForm({
                sign: "+",
                amount: 0,
                note: "",
                date: new Date().toISOString().split("T")[0],
            })
        } catch (err) {
            setEditDepositError("Failed to update deposit. Please try again.")
            // eslint-disable-next-line no-console
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const handleUpdateBankEntry = async () => {
        if (!id || !user || !editingBankEntry || !editingBankEntry._id) return

        setLoading(true)
        setEditBankError(null)
        try {
            const updatedUser = await userService.updateBankEntry(id, editingBankEntry._id, editBankForm)
            setUser(updatedUser)
            setShowEditBankDialog(false)
            setEditingBankEntry(null)
            setEditBankForm({
                bank: "",
                accountNo: "",
                name: "",
            })
        } catch (err) {
            setEditBankError("Failed to update bank entry. Please try again.")
            // eslint-disable-next-line no-console
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteDeposit = async () => {
        if (!id || !user || !editingDeposit) return

        if (!window.confirm("Are you sure you want to delete this deposit entry?")) {
            return
        }

        setLoading(true)
        setEditDepositError(null)
        try {
            const updatedUser = await userService.deleteDeposit(id, editingDeposit._id!)
            setUser(updatedUser)
            setShowEditDepositDialog(false)
            setEditingDeposit(null)
        } catch (err) {
            setEditDepositError("Failed to delete deposit. Please try again.")
            // eslint-disable-next-line no-console
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteBankEntry = async (bank: BankInfo, index: number) => {
        if (!id || !user) return

        if (!bank._id || bank._id.trim() === "") {
            setBankError("This bank entry cannot be deleted - missing valid ID.")
            return
        }

        if (!window.confirm(`Are you sure you want to delete bank account: ${bank.bank} - ${bank.accountNo}?`)) {
            return
        }

        setLoading(true)
        setBankError(null)
        try {
            const updatedUser = await userService.deleteBankEntry(id, bank._id)
            setUser(updatedUser)
        } catch (err) {
            setBankError("Failed to delete bank account. Please try again.")
            // eslint-disable-next-line no-console
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const openEditBankEntry = (bank: BankInfo) => {
        setEditingBankEntry(bank)
        setEditBankForm({
            _id: bank._id,
            bank: bank.bank || "",
            accountNo: bank.accountNo || "",
            name: bank.name || "",
        })
        setShowEditBankDialog(true)
    }

    const closeEditBankEntryDialog = () => {
        setShowEditBankDialog(false)
        setEditBankError(null)
        setEditingBankEntry(null)
        setEditBankForm({
            _id: undefined,
            bank: "",
            accountNo: "",
            name: "",
        })
    }

    const handleAddBankEntry = async () => {
        if (!id || !user) return

        setLoading(true)
        setBankError(null)
        try {
            const updatedUser = await userService.addBankEntry(id, bankForm)
            setUser(updatedUser)
            setShowBankDialog(false)
            setBankForm({
                bank: "",
                accountNo: "",
                name: "",
            })
        } catch (err) {
            setBankError("Failed to add bank entry. Please try again.")
            // eslint-disable-next-line no-console
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const closeBankDialog = () => {
        setShowBankDialog(false)
        setBankError(null)
    }

    // Derived data
    const transactions = useMemo(
        () =>
            [...(user?.deposit?.detail || [])].sort(
                (a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
            ),
        [user]
    )

    const totals = useMemo(() => {
        return transactions.reduce(
            (acc, tx) => {
                const amount = Number(tx.amount) || 0
                if (tx.sign === "-") acc.withdrawals += amount
                else acc.deposits += amount
                return acc
            },
            { deposits: 0, withdrawals: 0 }
        )
    }, [transactions])

    const displayName = user?.username ||  user?.fullname || "Unnamed user"
    const balance = Number(user?.deposit?.total) || 0

    if (loading) {
        return (
            <div className="p-4">
                <div className="text-center py-8">Loading user...</div>
            </div>
        )
    }

    if (!user) {
        return (
            <div className="p-4">
                <div className="text-center py-8 text-muted-foreground">User not found</div>
            </div>
        )
    }

    return (
        <div className="p-4 min-h-screen bg-slate-50">
            <div className="max-w-6xl mx-auto">
                {/* Page toolbar */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="icon" onClick={() => navigate("/users")}>
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                        <div>
                            <h2 className="text-2xl font-bold tracking-tight">User details</h2>
                            <p className="text-sm text-muted-foreground">Manage account, deposits and bank information</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon">
                            <MoreHorizontal className="w-5 h-5" />
                        </Button>
                    </div>
                </div>

                {/* Profile hero section */}
                <Card className="mb-4 overflow-hidden">
                    <div className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 px-4 py-4 text-white">
                        <div className="absolute right-[-60px] top-[-100px] w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                        
                        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-3">
                            <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                    <h1 className="text-2xl font-bold tracking-tight">{displayName}</h1>
                                </div>
                                {/*<div className="flex flex-wrap gap-3 text-blue-100/80 text-xs">
                                    <div className="flex items-center gap-2">
                                        <span>@{user.username}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span>{user.email}</span>
                                    </div>
                                </div>*/}
                            </div>
                            <div className="flex flex-wrap gap-2 items-center self-sm:self-start">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-300 text-blue-900">
                                    {titleCase(user.role)}
                                </span>
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-400/20 text-blue-100 border border-blue-400/30">
                                    {titleCase(user.type)}
                                </span>
                            </div>
                        </div>

                        <div className="border-t border-white/10 my-4"></div>
                        
                        <div className="flex flex-wrap gap-4 text-blue-100/70 text-xs">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-3 h-3" />
                                <span>Member since {formatDate(user.createdAt)}</span>
                            </div>
                            <div className="font-mono">User ID: {user._id}</div>
                        </div>
                    </div>
                </Card>

                {/* Financial overview */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
                    <div>
                        <h3 className="text-lg font-bold">Financial overview</h3>
                        <p className="text-sm text-muted-foreground">Deposit position and history</p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="default" size="sm" onClick={() => setShowDepositDialog(true)}>
                            <Plus className="w-4 h-4 mr-2" />
                             create deposit
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Card className="bg-gradient-to-br from-blue-800 to-blue-700 text-white border-none flex flex-col justify-center px-4 py-3">
                        <div>
                            <p className="text-blue-100/80 text-xs mb-1">deposit balance</p>
                            <h4 className="text-xl font-bold tracking-tight">{formatNumber(balance)}</h4>
                        </div>
                    </Card>
                    <Card className="flex flex-col justify-center px-4 py-3">
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-xs text-muted-foreground">Total deposits</p>
                                <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                    <TrendingUp className="w-3 h-3" />
                                </div>
                            </div>
                            <p className="text-xl font-bold">{formatNumber(totals.deposits)}</p>
                        </div>
                    </Card>
                    <Card className="flex flex-col justify-center px-4 py-3">
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-xs text-muted-foreground">Total withdrawals</p>
                                <div className="w-6 h-6 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                                    <TrendingDown className="w-3 h-3" />
                                </div>
                            </div>
                            <p className="text-xl font-bold text-red-600">{formatNumber(totals.withdrawals)}</p>
                        </div>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left column - Account info and Bank accounts */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <div className="text-blue-700">
                                        <UserIcon className="w-5 h-5" />
                                    </div>
                                    Account information
                                    <Button variant="ghost" size="icon" className="h-8 w-8 ml-auto" onClick={openEditAccount}>
                                        <Edit className="w-4 h-4" />
                                    </Button>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-0">
                                <div className="py-4 border-b border-slate-100">
                                    <p className="text-xs text-muted-foreground mb-1">Full name</p>
                                    <p className="font-medium">{user.fullname || "—"}</p>
                                </div>
                                <div className="py-4 border-b border-slate-100">
                                    <p className="text-xs text-muted-foreground mb-1">Username</p>
                                    <p className="font-medium">@{user.username}</p>
                                </div>
                                <div className="py-4 border-b border-slate-100">
                                    <p className="text-xs text-muted-foreground mb-1">Email address</p>
                                    <p className="font-medium">{user.email}</p>
                                </div>
                                <div className="py-4 border-b border-slate-100">
                                    <p className="text-xs text-muted-foreground mb-1">Role</p>
                                    <p className="font-medium">{titleCase(user.role)}</p>
                                </div>
                                <div className="py-4 border-b border-slate-100">
                                    <p className="text-xs text-muted-foreground mb-1">User type</p>
                                    <p className="font-medium">{titleCase(user.type)}</p>
                                </div>
                                <div className="py-4">
                                    <p className="text-xs text-muted-foreground mb-1">Created at</p>
                                    <p className="font-medium">{formatDate(user.createdAt)}</p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle className="flex items-center gap-2">
                                    <div className="text-blue-700">
                                        <Banknote className="w-5 h-5" />
                                    </div>
                                    Bank accounts
                                </CardTitle>
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setShowBankDialog(true)}>
                                    <Plus className="w-4 h-4" />
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {(!user.bankInfo || user.bankInfo.length === 0) ? (
                                    <div className="py-8 text-center">
                                        <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                                        <p className="text-sm text-muted-foreground">No bank accounts have been added.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {user.bankInfo.filter(bank => bank._id).map((bank, index) => (
                                            <div
                                                key={`${bank.bank}-${bank.accountNo}-${index}`}
                                                className="p-2 border border-slate-200 rounded-lg bg-slate-50/30 flex items-center justify-between"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-md bg-blue-50 text-blue-700 flex items-center justify-center">
                                                        <Banknote className="w-4 h-4" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium">{bank.bank || "Bank"}</p>
                                                        <p className="text-[10px] text-muted-foreground">{bank.name || "Account holder"}</p>
                                                        <p className="text-[10px] text-muted-foreground">{bank.accountNo}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                                        onClick={() => openEditBankEntry(bank)}
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                                        onClick={() => handleDeleteBankEntry(bank, index)}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                        {user.bankInfo.some(bank => !bank._id) && (
                                            <div className="p-3 rounded-lg bg-yellow-50 text-yellow-800 text-xs">
                                                Some bank entries cannot be edited or deleted because they are missing valid IDs. Please contact support to fix these entries.
                                            </div>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right column - Transaction history */}
                    <Card className="lg:col-span-2">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <div className="text-blue-700">
                                    <Wallet className="w-5 h-5" />
                                </div>
                                Deposit history
                            </CardTitle>
                            <Button variant="ghost" size="sm">
                                View all
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-xl border border-slate-200 overflow-hidden">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-slate-50">
                                            <TableHead className="font-medium text-xs uppercase tracking-wider">Transaction</TableHead>
                                            <TableHead className="font-medium text-xs uppercase tracking-wider">Date</TableHead>
                                            <TableHead className="font-medium text-xs uppercase tracking-wider text-right">Amount</TableHead>
                                            <TableHead className="font-medium text-xs uppercase tracking-wider text-center">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {transactions.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                                                    No deposit transactions yet.
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            transactions.map((tx, index) => {
                                                const isDeposit = tx.sign !== "-"
                                                return (
                                                    <TableRow key={tx._id || `${tx.date}-${index}`} className="hover:bg-slate-50/50">
                                                        <TableCell className="py-4">
                                                            <div className="flex items-center gap-3">
                                                                <div
                                                                    className={`w-9 h-9 rounded-full flex items-center justify-center ${
                                                                        isDeposit
                                                                            ? "bg-emerald-50 text-emerald-600"
                                                                            : "bg-red-50 text-red-600"
                                                                    }`}
                                                                >
                                                                    {isDeposit ? (
                                                                        <TrendingUp className="w-4 h-4" />
                                                                    ) : (
                                                                        <TrendingDown className="w-4 h-4" />
                                                                    )}
                                                                </div>
                                                                <div>
                                                                    <p className="font-medium">{tx.note || (isDeposit ? "Deposit" : "Withdrawal")}</p>
                                                                    <p className="text-xs text-muted-foreground">
                                                                        {isDeposit ? "Deposit" : "Withdrawal"}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="py-4 text-muted-foreground">
                                                            {formatDate(tx.date || "")}
                                                        </TableCell>
                                                        <TableCell className="py-4 text-right font-medium">
                                                            <span className={isDeposit ? "text-emerald-600" : "text-red-600"}>
                                                                {isDeposit ? "+" : "−"} {formatNumber(tx.amount || 0)}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="py-4 text-center">
                                                            <div className="flex items-center justify-center gap-1">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                                                    onClick={() => openEditDeposit(tx)}
                                                                >
                                                                    <Edit className="w-4 h-4" />
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                                                                    onClick={() => openEditDeposit(tx)}
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </Button>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                )
                                            })
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                            <p className="text-xs text-muted-foreground mt-3">
                                Showing {transactions.length} transaction{transactions.length !== 1 ? "s" : ""}. Transaction totals above are calculated from the available detail entries.
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="text-center text-xs text-muted-foreground mt-8 py-4">
                    User management · Financial account details
                </div>
            </div>

            {/* Add Deposit Dialog */}
            <Dialog open={showDepositDialog} onOpenChange={closeDepositDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Deposit</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        {depositError && (
                            <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                                {depositError}
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="sign">Transaction Type</Label>
                            <div className="flex gap-2">
                                <Button
                                    type="button"
                                    variant={depositForm.sign === "+" ? "default" : "outline"}
                                    onClick={() => setDepositForm({ ...depositForm, sign: "+" })}
                                    className="flex-1"
                                >
                                    <TrendingUp className="w-4 h-4 mr-2" />
                                    Deposit (+)
                                </Button>
                                <Button
                                    type="button"
                                    variant={depositForm.sign === "-" ? "default" : "outline"}
                                    onClick={() => setDepositForm({ ...depositForm, sign: "-" })}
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
                                value={depositForm.amount || ""}
                                onChange={(e) => setDepositForm({ ...depositForm, amount: parseFloat(e.target.value) || 0 })}
                                placeholder="Enter amount"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="date">Date</Label>
                            <Input
                                id="date"
                                type="date"
                                value={depositForm.date || ""}
                                onChange={(e) => setDepositForm({ ...depositForm, date: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="note">Note (optional)</Label>
                            <Textarea
                                id="note"
                                value={depositForm.note || ""}
                                onChange={(e) => setDepositForm({ ...depositForm, note: e.target.value })}
                                placeholder="Enter a note for this transaction"
                                rows={3}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={closeDepositDialog}>
                            Cancel
                        </Button>
                        <Button onClick={handleAddDeposit} disabled={!depositForm.amount}>
                            Add Deposit
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Deposit Dialog */}
            <Dialog open={showEditDepositDialog} onOpenChange={closeEditDepositDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingDeposit ? "Edit Deposit Entry" : "Add Deposit"}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        {editDepositError && (
                            <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                                {editDepositError}
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="edit-sign">Transaction Type</Label>
                            <div className="flex gap-2">
                                <Button
                                    type="button"
                                    variant={editDepositForm.sign === "+" ? "default" : "outline"}
                                    onClick={() => setEditDepositForm({ ...editDepositForm, sign: "+" })}
                                    className="flex-1"
                                >
                                    <TrendingUp className="w-4 h-4 mr-2" />
                                    Deposit (+)
                                </Button>
                                <Button
                                    type="button"
                                    variant={editDepositForm.sign === "-" ? "default" : "outline"}
                                    onClick={() => setEditDepositForm({ ...editDepositForm, sign: "-" })}
                                    className="flex-1"
                                >
                                    <TrendingDown className="w-4 h-4 mr-2" />
                                    Withdrawal (-)
                                </Button>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-amount">Amount</Label>
                            <Input
                                id="edit-amount"
                                type="number"
                                min="0"
                                step="1000"
                                value={editDepositForm.amount || ""}
                                onChange={(e) => setEditDepositForm({ ...editDepositForm, amount: parseFloat(e.target.value) || 0 })}
                                placeholder="Enter amount"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-date">Date</Label>
                            <Input
                                id="edit-date"
                                type="date"
                                value={editDepositForm.date || ""}
                                onChange={(e) => setEditDepositForm({ ...editDepositForm, date: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-note">Note (optional)</Label>
                            <Textarea
                                id="edit-note"
                                value={editDepositForm.note || ""}
                                onChange={(e) => setEditDepositForm({ ...editDepositForm, note: e.target.value })}
                                placeholder="Enter a note for this transaction"
                                rows={3}
                            />
                        </div>
                    </div>
                    <DialogFooter className="gap-2">
                        {editingDeposit && (
                            <Button variant="destructive" onClick={handleDeleteDeposit}>
                                Delete
                            </Button>
                        )}
                        <Button variant="outline" onClick={closeEditDepositDialog}>
                            Cancel
                        </Button>
                        <Button onClick={handleUpdateDeposit} disabled={!editDepositForm.amount}>
                            {editingDeposit ? "Update Deposit" : "Add Deposit"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Add Bank Entry Dialog */}
            <Dialog open={showBankDialog} onOpenChange={closeBankDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Bank Entry</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        {bankError && (
                            <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                                {bankError}
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="bank">Bank Name</Label>
                            <Input
                                id="bank"
                                value={bankForm.bank}
                                onChange={(e) => setBankForm({ ...bankForm, bank: e.target.value })}
                                placeholder="e.g., BCA, Mandiri"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="accountNo">Account Number</Label>
                            <Input
                                id="accountNo"
                                value={bankForm.accountNo}
                                onChange={(e) => setBankForm({ ...bankForm, accountNo: e.target.value })}
                                placeholder="Enter account number"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="accountName">Account Holder Name</Label>
                            <Input
                                id="accountName"
                                value={bankForm.name}
                                onChange={(e) => setBankForm({ ...bankForm, name: e.target.value })}
                                placeholder="Enter account holder name"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={closeBankDialog}>
                            Cancel
                        </Button>
                        <Button onClick={handleAddBankEntry} disabled={!bankForm.bank || !bankForm.accountNo || !bankForm.name}>
                            Add Bank Entry
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Bank Entry Dialog */}
            <Dialog open={showEditBankDialog} onOpenChange={closeEditBankEntryDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingBankEntry ? "Edit Bank Entry" : "Add Bank Entry"}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        {editBankError && (
                            <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                                {editBankError}
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="edit-bank">Bank Name</Label>
                            <Input
                                id="edit-bank"
                                value={editBankForm.bank}
                                onChange={(e) => setEditBankForm({ ...editBankForm, bank: e.target.value })}
                                placeholder="e.g., BCA, Mandiri"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-accountNo">Account Number</Label>
                            <Input
                                id="edit-accountNo"
                                value={editBankForm.accountNo}
                                onChange={(e) => setEditBankForm({ ...editBankForm, accountNo: e.target.value })}
                                placeholder="Enter account number"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-accountName">Account Holder Name</Label>
                            <Input
                                id="edit-accountName"
                                value={editBankForm.name}
                                onChange={(e) => setEditBankForm({ ...editBankForm, name: e.target.value })}
                                placeholder="Enter account holder name"
                            />
                        </div>
                    </div>
                    <DialogFooter className="gap-2">
                        {editingBankEntry && (
                            <Button variant="destructive" onClick={() => { closeEditBankEntryDialog(); handleDeleteBankEntry(editingBankEntry, -1); }}>
                                Delete
                            </Button>
                        )}
                        <Button variant="outline" onClick={closeEditBankEntryDialog}>
                            Cancel
                        </Button>
                        <Button onClick={handleUpdateBankEntry} disabled={!editBankForm.bank || !editBankForm.accountNo || !editBankForm.name}>
                            {editingBankEntry ? "Update Bank Entry" : "Add Bank Entry"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Account Dialog */}
            <Dialog open={showEditAccountDialog} onOpenChange={closeEditAccountDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Account Information</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        {editAccountError && (
                            <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                                {editAccountError}
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="fullname">Full name</Label>
                            <Input
                                id="fullname"
                                value={editAccountForm.fullname}
                                onChange={(e) => setEditAccountForm({ ...editAccountForm, fullname: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="username">Username</Label>
                            <Input
                                id="username"
                                value={editAccountForm.username}
                                onChange={(e) => setEditAccountForm({ ...editAccountForm, username: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email address</Label>
                            <Input
                                id="email"
                                type="email"
                                value={editAccountForm.email}
                                onChange={(e) => setEditAccountForm({ ...editAccountForm, email: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="role">Role</Label>
                            <select
                                id="role"
                                value={editAccountForm.role}
                                onChange={(e) => setEditAccountForm({ ...editAccountForm, role: e.target.value })}
                                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                                <option value="finance">Finance</option>
                                <option value="vendor">Vendor</option>
                                <option value="guest">Guest</option>
                                <option value="govt">Government</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="type">User type</Label>
                            <select
                                id="type"
                                value={editAccountForm.type}
                                onChange={(e) => setEditAccountForm({ ...editAccountForm, type: e.target.value as "indv" | "corp" | "govt" | "other" })}
                                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <option value="indv">Individual</option>
                                <option value="corp">Corporate</option>
                                <option value="govt">Government</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">New password (leave blank to keep current)</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Enter new password"
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                                    ) : (
                                        <Eye className="h-4 w-4 text-muted-foreground" />
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={closeEditAccountDialog}>
                            Cancel
                        </Button>
                        <Button onClick={handleUpdateAccount}>
                            Save Changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default UserDetail