import { Wallet, TrendingUp, TrendingDown, Pencil, Trash2 } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { formatDate, formatNumber } from "@/utils/formatters"
import type { DepositDetail } from "@/services/user"

interface DepositHistoryTableProps {
    transactions: DepositDetail[]
    onEditDeposit: (deposit: DepositDetail) => void
    onDeleteDeposit: (deposit: DepositDetail) => void
}

export const DepositHistoryTable = ({ transactions, onEditDeposit, onDeleteDeposit }: DepositHistoryTableProps) => {
    return (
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
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                                        onClick={() => onEditDeposit(tx)}
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                                        onClick={() => onDeleteDeposit(tx)}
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
    )
}