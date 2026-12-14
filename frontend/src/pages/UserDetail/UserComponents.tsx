import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
    User as UserIcon,
    Banknote,
    Plus,
    // TrendingUp,
    TrendingDown,
    Edit,
} from "lucide-react"
import { formatDate } from "@/utils/formatters"
import { titleCase } from "./utils"
import { BankCard } from "./BankCard"
// import { DepositHistoryTable } from "./DepositHistoryTable"
import type { User, BankInfo } from "@/services/user"

interface FinancialOverviewProps {
    balance: number
    totals: { deposits: number; withdrawals: number }
    setShowDepositDialog: (val: boolean) => void
}

export const FinancialOverview = ({ setShowDepositDialog }: FinancialOverviewProps) => {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
            <div>
                <h3 className="text-lg font-bold">Financial overview</h3>
                <p className="text-sm text-muted-foreground">Current deposit position and transaction totals</p>
            </div>
            <div className="flex gap-2">
                <Button variant="outline" size="sm">
                    <TrendingDown className="w-4 h-4 mr-2" />
                    Withdraw
                </Button>
                <Button variant="default" size="sm" onClick={() => setShowDepositDialog(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add deposit
                </Button>
            </div>
        </div>
    )
}

interface BankAccountsSectionProps {
    user: User
    onEditBankEntry: (bank: BankInfo) => void
    onDeleteBankEntry: (bank: BankInfo, index: number) => void
    setShowBankDialog: (val: boolean) => void
}

export const BankAccountsSection = ({ user, onEditBankEntry, onDeleteBankEntry, setShowBankDialog }: BankAccountsSectionProps) => {
    return (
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
                <BankCard user={user} onEditBankEntry={onEditBankEntry} onDeleteBankEntry={onDeleteBankEntry} />
            </CardContent>
        </Card>
    )
}

interface AccountInfoSectionProps {
    user: User
    openEditAccount: () => void
}

export const AccountInfoSection = ({ user, openEditAccount }: AccountInfoSectionProps) => {
    return (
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
    )
}