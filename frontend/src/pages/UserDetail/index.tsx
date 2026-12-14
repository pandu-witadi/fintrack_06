import { useState, useEffect, useMemo } from "react"
import { useParams } from "react-router-dom"
import { Card } from "@/components/ui/card"
// import { Button } from "@/components/ui/button"
import { TrendingUp, TrendingDown } from "lucide-react"
import { formatNumber } from "@/utils/formatters"
import { userService, type DepositDetail, type BankInfo, type AddDepositRequest, type UpdateDepositRequest } from "@/services/user"
// import { titleCase } from "./utils"
import { UserProfileSection } from "./UserProfileSection"
import { FinancialOverview } from "./UserComponents"
import { AccountInfoSection } from "./UserComponents"
import { BankAccountsSection } from "./UserComponents"
import { DepositHistoryTable } from "./DepositHistoryTable"
import { AddDepositDialog } from "./AddDepositDialog"
import { EditDepositDialog } from "./EditDepositDialog"
import { AddBankEntryDialog } from "./AddBankEntryDialog"
import { EditBankEntryDialog } from "./EditBankEntryDialog"
import { EditAccountDialog } from "./EditAccountDialog"

interface User {
    _id: string
    username: string
    email: string
    fullname?: string
    role: string
    type: "indv" | "corp" | "govt" | "other"
    password?: string
    bankInfo?: BankInfo[]
    deposit?: {
        total?: number
        detail?: DepositDetail[]
    }
    createdAt: string
}

export const UserDetail = () => {
    const { id } = useParams<{ id: string }>()
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)

    // Deposit form state
    const [showDepositDialog, setShowDepositDialog] = useState(false)
    const [depositForm, setDepositForm] = useState<AddDepositRequest>({ sign: "+", amount: 0, note: "", date: new Date().toISOString().split("T")[0] })
    const [depositError, setDepositError] = useState<string | null>(null)

    // Edit deposit state
    const [showEditDepositDialog, setShowEditDepositDialog] = useState(false)
    const [editingDeposit, setEditingDeposit] = useState<DepositDetail | null>(null)
    const [editDepositForm, setEditDepositForm] = useState<UpdateDepositRequest>({ sign: "+", amount: 0, note: "", date: new Date().toISOString().split("T")[0] })
    const [editDepositError, setEditDepositError] = useState<string | null>(null)

    // Bank entry state
    const [showBankDialog, setShowBankDialog] = useState(false)
    const [bankForm, setBankForm] = useState({ bank: "", accountNo: "", name: "" })
    const [bankError, setBankError] = useState<string | null>(null)
    const [showEditBankDialog, setShowEditBankDialog] = useState(false)
    const [editingBankEntry, setEditingBankEntry] = useState<BankInfo | null>(null)
    const [editBankForm, setEditBankForm] = useState<AddBankEntryRequest & { _id?: string }>({ bank: "", accountNo: "", name: "" })
    const [editBankError, setEditBankError] = useState<string | null>(null)

    // Edit account state
    const [showEditAccountDialog, setShowEditAccountDialog] = useState(false)
    const [editAccountDialogForm, setEditAccountDialogForm] = useState({ fullname: "", username: "", email: "", role: "", type: "indv" as "indv" | "corp" | "govt" | "other" })
    const [editAccountDialogPassword, setEditAccountDialogPassword] = useState("")
    const [editAccountError, setEditAccountError] = useState<string | null>(null)

    useEffect(() => { id && fetchUser() }, [id])

    const fetchUser = async () => {
        setLoading(true)
        try {
            const userData = await userService.fetchUserById(id!)
            setUser(userData)
            setEditAccountDialogForm({ fullname: userData.fullname || "", username: userData.username, email: userData.email, role: userData.role, type: userData.type })
        } catch (err) { console.error(err) } finally { setLoading(false) }
    }

    const handleAddDeposit = async () => {
        if (!id || !user) return
        setLoading(true)
        setDepositError(null)
        try {
            const addDepositData = {
                sign: depositForm.sign as "+" | "-",
                amount: depositForm.amount,
                note: depositForm.note,
                date: depositForm.date
            }
            const updatedUser = await userService.addDeposit(id, addDepositData)
            setUser(updatedUser)
            setShowDepositDialog(false)
            setDepositForm({ sign: "+", amount: 0, note: "", date: new Date().toISOString().split("T")[0] })
        } catch (err) { setDepositError("Failed to add deposit") } finally { setLoading(false) }
    }

    const openEditDeposit = (deposit: DepositDetail) => {
        setEditingDeposit(deposit)
        setEditDepositForm({ sign: deposit.sign || "+", amount: deposit.amount || 0, note: deposit.note || "", date: deposit.date ? deposit.date.split("T")[0] : new Date().toISOString().split("T")[0] })
        setShowEditDepositDialog(true)
    }

    const closeEditDepositDialog = () => { setShowEditDepositDialog(false); setEditDepositError(null); setEditingDeposit(null) }

    const handleUpdateDeposit = async () => {
        if (!id || !user || !editingDeposit) return
        setLoading(true)
        setEditDepositError(null)
        try {
            const updateDepositData = {
                sign: editDepositForm.sign as "+" | "-",
                amount: editDepositForm.amount,
                note: editDepositForm.note,
                date: editDepositForm.date
            }
            const updatedUser = await userService.updateDeposit(id, editingDeposit._id!, updateDepositData)
            setUser(updatedUser)
            setShowEditDepositDialog(false)
            setEditingDeposit(null)
            setEditDepositForm({ sign: "+", amount: 0, note: "", date: new Date().toISOString().split("T")[0] })
        } catch (err) { setEditDepositError("Failed to update deposit") } finally { setLoading(false) }
    }

    const handleDeleteDeposit = async () => {
        if (!id || !user || !editingDeposit) return
        if (!window.confirm("Delete this deposit entry?")) return
        setLoading(true)
        setEditDepositError(null)
        try {
            const updatedUser = await userService.deleteDeposit(id, editingDeposit._id!)
            setUser(updatedUser)
            setShowEditDepositDialog(false)
            setEditingDeposit(null)
        } catch (err) { setEditDepositError("Failed to delete deposit") } finally { setLoading(false) }
    }

    const handleAddBankEntry = async () => {
        if (!id || !user) return
        setLoading(true)
        setBankError(null)
        try {
            const updatedUser = await userService.addBankEntry(id, bankForm)
            setUser(updatedUser)
            setShowBankDialog(false)
            setBankForm({ bank: "", accountNo: "", name: "" })
        } catch (err) { setBankError("Failed to add bank entry") } finally { setLoading(false) }
    }

    const closeBankDialog = () => { setShowBankDialog(false); setBankError(null) }

    const openEditBankEntry = (bank: BankInfo) => {
        if (!bank._id) { setBankError("This bank entry cannot be edited because it is missing a valid ID. Please contact support to fix this entry."); return }
        setEditingBankEntry(bank)
        setEditBankForm({ _id: bank._id, bank: bank.bank, accountNo: bank.accountNo, name: bank.name })
        setShowEditBankDialog(true)
    }

    const closeEditBankEntryDialog = () => { setShowEditBankDialog(false); setEditBankError(null); setEditingBankEntry(null); setEditBankForm({ _id: undefined, bank: "", accountNo: "", name: "" }) }

    const handleUpdateBankEntry = async () => {
        if (!id || !user) { console.error("Missing id or user"); return }
        if (!editingBankEntry || !editingBankEntry._id) { console.error("Missing editingBankEntry or _id", { editingBankEntry }); return }
        setLoading(true)
        setEditBankError(null)
        try {
            const updatedUser = await userService.updateBankEntry(id, editingBankEntry._id, editBankForm)
            setUser(updatedUser)
            setShowEditBankDialog(false)
            setEditingBankEntry(null)
            setEditBankForm({ bank: "", accountNo: "", name: "" })
        } catch (err) { 
            console.error("Failed to update bank entry", err)
            setEditBankError("Failed to update bank entry") 
        } finally { setLoading(false) }
    }

    const handleDeleteBankEntry = async (bank: BankInfo) => {
        if (!id || !user) return
        if (!bank._id) { setBankError("This bank entry cannot be deleted"); return }
        if (!window.confirm(`Delete bank account: ${bank.bank} - ${bank.accountNo}?`)) return
        setLoading(true)
        setBankError(null)
        try {
            const updatedUser = await userService.deleteBankEntry(id, bank._id)
            setUser(updatedUser)
        } catch (err) { setBankError("Failed to delete bank account") } finally { setLoading(false) }
    }

    const openEditAccount = () => {
        setEditAccountDialogForm({ fullname: user?.fullname || "", username: user?.username || "", email: user?.email || "", role: user?.role || "", type: user?.type || "indv" })
        setEditAccountDialogPassword("")
        setShowEditAccountDialog(true)
    }

    const closeEditAccountDialog = () => { setShowEditAccountDialog(false); setEditAccountError(null); setEditAccountDialogPassword("") }

    const handleUpdateAccount = async (formData: { fullname: string; username: string; email: string; role: string; type: "indv" | "corp" | "govt" | "other" }) => {
        if (!id || !user) return
        setLoading(true)
        setEditAccountError(null)
        try {
            const updateData: Partial<User> = { fullname: formData.fullname, username: formData.username, email: formData.email, role: formData.role, type: formData.type }
            if (editAccountDialogPassword.trim()) updateData.password = editAccountDialogPassword.trim()
            const updatedUser = await userService.updateUser(id, updateData)
            setUser(updatedUser)
            setShowEditAccountDialog(false)
        } catch (err) { setEditAccountError("Failed to update account") } finally { setLoading(false) }
    }

    const transactions = useMemo(() => [...(user?.deposit?.detail || [])].sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()), [user])
    const totals = useMemo(() => transactions.reduce((acc, tx) => { const amount = Number(tx.amount) || 0; if (tx.sign === "-") acc.withdrawals += amount; else acc.deposits += amount; return acc }, { deposits: 0, withdrawals: 0 }), [transactions])
    const balance = Number(user?.deposit?.total) || 0
    const displayName = user?.username || user?.fullname || "Unnamed user"

    if (loading) return <div className="p-4"><div className="text-center py-8">Loading user...</div></div>
    if (!user) return <div className="p-4"><div className="text-center py-8 text-muted-foreground">User not found</div></div>

    return (
        <div className="p-4 min-h-screen bg-slate-50">
            <div className="max-w-6xl mx-auto">
                <UserProfileSection displayName={displayName} />
                <FinancialOverview balance={balance} totals={totals} setShowDepositDialog={setShowDepositDialog} />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Card className="bg-gradient-to-br from-blue-800 to-blue-700 text-white border-none flex flex-col justify-center px-4 py-3">
                        <div>
                            <p className="text-blue-100/80 text-xs mb-1">Current deposit balance</p>
                            <h4 className="text-xl font-bold tracking-tight">{formatNumber(balance)}</h4>
                            {/*<p className="text-xs text-blue-200/60 mt-1">From deposit.total</p>*/}
                        </div>
                    </Card>
                    <Card className="flex flex-col justify-center px-4 py-3"><div><div className="flex items-center justify-between mb-2"><p className="text-xs text-muted-foreground">Total deposits</p><div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center"><TrendingUp className="w-3 h-3" /></div></div><p className="text-xl font-bold">{formatNumber(totals.deposits)}</p></div></Card>
                    <Card className="flex flex-col justify-center px-4 py-3"><div><div className="flex items-center justify-between mb-2"><p className="text-xs text-muted-foreground">Total withdrawals</p><div className="w-6 h-6 rounded-full bg-red-50 text-red-600 flex items-center justify-center"><TrendingDown className="w-3 h-3" /></div></div><p className="text-xl font-bold text-red-600">{formatNumber(totals.withdrawals)}</p></div></Card>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="space-y-6">
                        <AccountInfoSection user={user} openEditAccount={openEditAccount} />
                        <BankAccountsSection user={user} onEditBankEntry={openEditBankEntry} onDeleteBankEntry={handleDeleteBankEntry} setShowBankDialog={setShowBankDialog} />
                    </div>
                    <DepositHistoryTable transactions={transactions} onEditDeposit={openEditDeposit} onDeleteDeposit={() => openEditDeposit(editingDeposit!)} />
                </div>
                <div className="text-center text-xs text-muted-foreground mt-8 py-4">User management · Financial account details</div>
            </div>
            <AddDepositDialog isOpen={showDepositDialog} onClose={() => setShowDepositDialog(false)} form={depositForm} setForm={setDepositForm} error={depositError} onSubmit={handleAddDeposit} />
            <EditDepositDialog isOpen={showEditDepositDialog} onClose={closeEditDepositDialog} form={editDepositForm} setForm={setEditDepositForm} error={editDepositError} onSubmit={handleUpdateDeposit} onDelete={handleDeleteDeposit} isEditing={!!editingDeposit} />
            <AddBankEntryDialog isOpen={showBankDialog} onClose={closeBankDialog} form={bankForm} setForm={setBankForm} error={bankError} onSubmit={handleAddBankEntry} />
            <EditBankEntryDialog isOpen={showEditBankDialog} onClose={closeEditBankEntryDialog} form={editBankForm} setForm={setEditBankForm} error={editBankError} onSubmit={handleUpdateBankEntry} onDelete={() => { closeEditBankEntryDialog(); if (editingBankEntry) handleDeleteBankEntry(editingBankEntry) }} isEditing={!!editingBankEntry} />
            <EditAccountDialog isOpen={showEditAccountDialog} onClose={closeEditAccountDialog} initialFullname={editAccountDialogForm.fullname} initialUsername={editAccountDialogForm.username} initialEmail={editAccountDialogForm.email} initialRole={editAccountDialogForm.role} initialType={editAccountDialogForm.type} onSubmit={handleUpdateAccount} error={editAccountError} />
        </div>
    )
}

type AddBankEntryRequest = { bank: string; accountNo: string; name: string }

export default UserDetail