import { Banknote, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { User } from "@/services/user"
import type { BankInfo } from "@/services/user"

interface BankCardProps {
    user: User
    onEditBankEntry: (bank: BankInfo) => void
    onDeleteBankEntry: (bank: BankInfo, index: number) => void
}

export const BankCard = ({ user, onEditBankEntry, onDeleteBankEntry }: BankCardProps) => {
    if (!user.bankInfo || user.bankInfo.length === 0) {
        return (
            <div className="py-8 text-center">
                <Banknote className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No bank accounts have been added.</p>
            </div>
        )
    }

    const bankEntries = user.bankInfo || []

    return (
        <div className="space-y-3">
            {bankEntries.map((bank, index) => (
                <div
                    key={`${bank.bank}-${bank.accountNo}-${index}`}
                    className="p-2 border border-slate-200 rounded-lg bg-slate-50/30 flex items-center justify-between"
                >
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-md bg-blue-50 text-blue-700 flex items-center justify-center">
                            <Banknote className="w-4 h-4" />
                        </div>
                        <div>
                            <p className="text-base font-medium">{bank.bank || "Bank"}</p>
                            <p className="text-xs text-muted-foreground">{bank.name || "Account holder"}</p>
                            <p className="text-base text-muted-foreground font-medium">{bank.accountNo}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            onClick={() => onEditBankEntry(bank)}
                        >
                            <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => onDeleteBankEntry(bank, index)}
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            ))}
        </div>
    )
}