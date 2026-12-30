import { useState, useEffect, cloneElement } from "react";
import * as React from "react";
import { useNavigate } from "react-router-dom";
import { DndContext } from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import { Button } from "@/components/ui/button";
import { Save, Plus } from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast, successToast, errorToast } from "@/lib/toast";
import { Input } from "@/components/ui/input";

import { Table, TableBody, TableCell, TableRow, TableHead, TableHeader } from "@/components/ui/table";
import { formatNumber, formatDate } from "@/utils/formatters";
import { TypeBadge } from "@/components/TypeBadge";
import { DoneBadge } from "@/components/DoneBadge";
import { transactionService, type TransactionItem } from "@/services/transaction";
import { userService, type User } from "@/services/user";
import { projectService } from "@/services/project";
import { actualService, type ActualItem } from "@/services/actual";
import { cn } from "cn";

// Grab handle component for DnD: Renders a draggable handle icon for row reordering.
function GrabHandle({ attributes, listeners }: { attributes?: any; listeners?: any }) {
    return (
        <TableCell className="w-8 px-2 py-3 text-left hover:bg-muted">
            <div
                className="h-2 w-2 rounded-full bg-muted-foreground/30 cursor-grab active:cursor-grabbing"
                {...(attributes || {})}
                {...(listeners || {})}
            ></div>
        </TableCell>
    );
}

// Sortable transaction row component for DnD: Wraps a table row with drag-and-drop functionality using dnd-kit.
function TransactionSortableRow({ id, children, disabled }: { id: string; children: React.ReactNode; disabled?: boolean }) {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id, disabled });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    const grabHandleCell = React.Children.map(children, (child) => {
        if (React.isValidElement(child) && child.type === GrabHandle) {
            return cloneElement(child as React.ReactElement<any>, { attributes, listeners } as any);
        }
        return child;
    });

    return (
        <tr ref={setNodeRef} style={style} className={disabled ? '' : 'cursor-move border-b border-border'}>
            {grabHandleCell}
        </tr>
    );
}

// SortableTransactionRow: Renders a transaction or actual row with drag-handle support, handles transaction headers spanning multiple actual rows.
function SortableTransactionRow({ 
    transaction, 
    isSelected, 
    onSelect, 
    onCheckboxChange, 
    actual, 
    actualIndex, 
    actualsLength, 
    getAssignedUsername, 
    onEditTransaction, 
    users 
}: {
    transaction: TransactionItem;
    isSelected?: boolean;
    onSelect?: (transaction: TransactionItem) => void;
    onCheckboxChange?: (transactionId: string, checked: boolean) => void;
    actual?: ActualItem;
    actualIndex: number;
    actualsLength: number;
    getAssignedUsername: (assignedTo: string | null) => string;
    onEditTransaction: (transactionId: string) => void;
    users: User[];
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: actual && actualIndex === 0 ? transaction._id : (actual?._id || transaction._id) });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <>
            {actual ? (
                // Render actual row
                <tr
                    ref={setNodeRef}
                    style={style}
                    data-slot="table-row"
                    data-selected={isSelected}
                    className={cn(
                        "border-b transition-colors hover:bg-muted data-[selected=true]:bg-muted cursor-default",
                        actualIndex === 0 ? "" : "bg-muted/30"
                    )}
                >
                    {/* Shared transaction cells that span across all actual rows */}
                    {actualIndex === 0 && (
                        <>
                            <TableCell className="w-8 px-2 py-3 text-left" rowSpan={actualsLength}>
                                <div
                                    className="h-2 w-2 rounded-full bg-muted-foreground/30 cursor-grab active:cursor-grabbing"
                                    {...attributes}
                                    {...listeners}
                                ></div>
                            </TableCell>
                            <TableCell className="w-8 px-2 py-3" rowSpan={actualsLength}>
                                <input
                                    type="checkbox"
                                    checked={isSelected || false}
                                    onChange={(e) => {
                                        e.stopPropagation();
                                        onCheckboxChange?.(transaction._id, e.target.checked);
                                    }}
                                    className="rounded border-gray-300 text-primary focus:ring-primary"
                                />
                            </TableCell>
                            <TableCell className="w-[25%] py-3" rowSpan={actualsLength}>
                                <div
                                    className="font-medium truncate cursor-pointer hover:text-primary transition-colors"
                                    title={transaction.title}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onSelect?.(transaction);
                                    }}
                                >
                                    {transaction.title}
                                </div>
                            </TableCell>
                            <TableCell className="py-3" rowSpan={actualsLength}>
                                <div className="flex flex-col gap-0.5">
                                    {transaction.tags.map((tag, idx) => (
                                        <span key={idx} className="text-muted-foreground truncate text-xs" title={tag}>
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </TableCell>
                            <TableCell className="text-center py-3" rowSpan={actualsLength}>
                                <div className="flex items-center justify-center gap-1">
                                    <TypeBadge type={transaction.type} />
                                    <DoneBadge done={transaction.done} />
                                </div>
                            </TableCell>
                            <TableCell className="text-right font-medium py-3" rowSpan={actualsLength}>
                                {formatNumber(transaction.amount)}
                            </TableCell>
                            <TableCell className="text-right py-3" rowSpan={actualsLength}>
                                <span className="text-sm">{formatDate(transaction.exDate)}</span>
                            </TableCell>
                            <TableCell className="py-3" rowSpan={actualsLength}>
                                {transaction.assignedTo ? (
                                    <span className="font-medium text-muted-foreground">
                                        {getAssignedUsername(transaction.assignedTo)}
                                    </span>
                                ) : (
                                    <span className="text-muted-foreground">—</span>
                                )}
                            </TableCell>
                        </>
                    )}
                    {/* Actual row cells - rendered for all actual rows */}
                    <TableCell className="w-[15%] py-3 pl-8 border-l-2 border-border">
                        <div
                            className="font-medium text-sm hover:text-primary transition-colors cursor-pointer"
                            title={actual.title}
                            onClick={(e) => {
                                e.stopPropagation();
                                if (actual.transaction?.id) {
                                    onEditTransaction(actual.transaction.id);
                                }
                            }}
                        >
                            {actual.title}
                        </div>
                        {actual.assignedTo && (
                            <div className="mt-1 text-xs text-muted-foreground">
                                {getAssignedUsername(actual.assignedTo)}
                            </div>
                        )}
                    </TableCell>
                    <TableCell className="text-right font-medium py-3 pl-8">
                        {formatNumber(actual.amount)}
                    </TableCell>
                    <TableCell className="text-right py-3 pl-8">
                        <span className="text-xs text-muted-foreground">{formatDate(actual.exDate)}</span>
                    </TableCell>
                </tr>
            ) : (
                // Render transaction-only row (no actuals)
                <tr
                    ref={setNodeRef}
                    style={style}
                    data-slot="table-row"
                    data-selected={isSelected}
                    className={cn(
                        "border-b transition-colors hover:bg-muted data-[selected=true]:bg-muted cursor-default",
                    )}
                >
                    <TableCell className="w-8 px-2 py-3 text-left">
                        <div
                            className="h-2 w-2 rounded-full bg-muted-foreground/30 cursor-grab active:cursor-grabbing"
                            {...attributes}
                            {...listeners}
                        ></div>
                    </TableCell>
                    <TableCell className="w-8 px-2 py-3">
                        <input
                            type="checkbox"
                            checked={isSelected || false}
                            onChange={(e) => {
                                e.stopPropagation();
                                onCheckboxChange?.(transaction._id, e.target.checked);
                            }}
                            className="rounded border-gray-300 text-primary focus:ring-primary"
                        />
                    </TableCell>
                    <TableCell className="w-[25%] py-3">
                        <div
                            className="font-medium truncate cursor-pointer hover:text-primary transition-colors"
                            title={transaction.title}
                            onClick={(e) => {
                                e.stopPropagation();
                                onSelect?.(transaction);
                            }}
                        >
                            {transaction.title}
                        </div>
                    </TableCell>
                    <TableCell className="py-3">
                        <div className="flex flex-col gap-0.5">
                            {transaction.tags.map((tag, idx) => (
                                <span key={idx} className="text-muted-foreground truncate text-xs" title={tag}>
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </TableCell>
                    <TableCell className="text-center py-3">
                        <div className="flex items-center justify-center gap-1">
                            <TypeBadge type={transaction.type} />
                            <DoneBadge done={transaction.done} />
                        </div>
                    </TableCell>
                    <TableCell className="text-right font-medium py-3">
                        {formatNumber(transaction.amount)}
                    </TableCell>
                    <TableCell className="text-right py-3">
                        <span className="text-sm">{formatDate(transaction.exDate)}</span>
                    </TableCell>
                    <TableCell className="py-3">
                        {transaction.assignedTo ? (
                            <span className="font-medium text-muted-foreground">
                                {getAssignedUsername(transaction.assignedTo)}
                            </span>
                        ) : (
                            <span className="text-muted-foreground">—</span>
                        )}
                    </TableCell>
                </tr>
            )}
        </>
    );
}

interface TabTransactionProps {
    projectId: string;
}

// TabTransaction component: Displays and manages transaction items with sorting, filtering, selection, and CRUD operations.
export function TabTransaction({ projectId }: TabTransactionProps) {
    const navigate = useNavigate();
    const [transactions, setTransactions] = useState<TransactionItem[]>([]);
    const [actuals, setActuals] = useState<ActualItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Selected items state
    const [selectedTransactionIds, setSelectedTransactionIds] = useState<Set<string>>(new Set<string>());

    // Save position state
    const [isSaveDisabled, setIsSaveDisabled] = useState(true);

    // Filter state
    const [searchTitleTerm, setSearchTitleTerm] = useState("");
    const [searchTagTerm, setSearchTagTerm] = useState("");
    const [searchAssignedToTerm, setSearchAssignedToTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState<string>("");

    // Users for assignedTo display
    const [users, setUsers] = useState<User[]>([]);
    const [usersLoaded, setUsersLoaded] = useState(false);

    // Load transaction data: Fetches transaction items, actuals, project data, and users. Sets loading state on error.
    const loadData = async () => {
        try {
            const transactionsData = await transactionService.fetchTransactions(projectId);
            // Sort transactions by project.arrTransaction order, keeping unassigned ones at the end
            const transactionsSorted = transactionsData.sort((a: any, b: any) => {
                const indexA = transactionsData.findIndex((t: any) => t._id === a._id);
                const indexB = transactionsData.findIndex((t: any) => t._id === b._id);
                if (indexA === -1 && indexB === -1) return 0;
                if (indexA === -1) return 1;
                if (indexB === -1) return -1;
                return indexA - indexB;
            });
            setTransactions(transactionsSorted);

            // Fetch all actuals for the project
            const actualsData = await actualService.fetchActualsByProject(projectId);
            setActuals(actualsData);

            if (!usersLoaded) {
                const usersData = await userService.fetchUsers();
                setUsers(Array.isArray(usersData) ? usersData : ((usersData as any).data || []));
                setUsersLoaded(true);
            }
            setIsSaveDisabled(true);
        } catch (error: any) {
            console.error("Failed to load transactions:", error);
            setTransactions([]);
            setActuals([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (projectId) {
            loadData();
        }
    }, [projectId]);

    // Helper to get assigned user's username: Returns the username for a given user ID, or "—" if not found.
    const getAssignedUsername = (assignedTo: string | null): string => {
        if (!assignedTo) return "—";
        const user = users.find(u => u._id === assignedTo);
        return user ? user.username : "—";
    };

    // Helper to get actuals for a transaction: Groups actuals by transaction ID.
    const getTransactionActuals = (transactionId: string): ActualItem[] => {
        return actuals.filter(a => {
            // transaction can be either a string ID or an object with id property
            const txnId = typeof a.transaction === 'string' ? a.transaction : a.transaction?.id;
            return txnId === transactionId;
        });
    };

    // Helper to calculate total amount of actuals for a transaction.
    const getTransactionActualsTotal = (transactionId: string): number => {
        const actualsForTxn = getTransactionActuals(transactionId);
        return actualsForTxn.reduce((sum, a) => sum + a.amount, 0);
    };

    // Toggle single transaction selection: Adds or removes a transaction ID from the selected set.
    const toggleSelectTransaction = (transactionId: string) => {
        const newSet = new Set(selectedTransactionIds);
        newSet.has(transactionId) ? newSet.delete(transactionId) : newSet.add(transactionId);
        setSelectedTransactionIds(newSet);
    };

    // Toggle select all filtered transactions: Selects all filtered items or clears selection if all are already selected.
    const toggleSelectAll = () => {
        if (selectedTransactionIds.size === filteredTransactions.length) {
            setSelectedTransactionIds(new Set<string>());
        } else {
            setSelectedTransactionIds(new Set(filteredTransactions.map(a => a._id)));
        }
    };

    // Delete selected transactions: Confirms deletion, then removes all selected items.
    const handleDeleteSelected = async () => {
        if (selectedTransactionIds.size === 0) {
            toast({
                title: "Error",
                description: "No transactions selected",
                type: "error",
            });
            return;
        }

        if (!window.confirm(`Delete ${selectedTransactionIds.size} selected transaction item(s)?`)) {
            return;
        }

        try {
            await Promise.all(Array.from(selectedTransactionIds).map(id => transactionService.deleteTransaction(id)));
            toast({
                title: "Success",
                description: `${selectedTransactionIds.size} transaction(s) deleted successfully`,
            });
            setSelectedTransactionIds(new Set<string>());
            loadData();
        } catch (error: any) {
            const errorMessage = error?.response?.data?.error || "Failed to delete transactions";
            toast({
                title: "Error",
                description: errorMessage,
                type: "error",
            });
        }
    };

    // Edit transaction: Navigate to full-page view-edit for the transaction.
    const handleEditTransaction = (transactionId: string) => {
        navigate(`/projects/${projectId}/transaction/${transactionId}`);
    };

    // Add new transaction: Navigate to full-page view-edit in create mode.
    const handleAddTransaction = () => {
        navigate(`/projects/${projectId}/transaction/new?tab=transaction`);
    };

    // Save position: Updates project.arrTransaction with current transaction order.
    const handleSavePosition = async () => {
        try {
            await projectService.updateProject(projectId, { arrTransaction: transactions.map(a => a._id) });
            successToast("Position saved", "Transaction order has been saved");
            setIsSaveDisabled(true);
        } catch (error: any) {
            const errorMessage = error?.response?.data?.error || "Failed to save position";
            errorToast("Failed to save", errorMessage);
        }
    };

    // Apply filters: Filters transactions by title, tags, assignedTo, type. Does NOT sort - uses project.arrTransaction order.
    const filteredTransactions = transactions
        .filter((a) => {
            // Search by title
            if (searchTitleTerm && !a.title.toLowerCase().includes(searchTitleTerm.toLowerCase())) {
                return false;
            }
            // Search by tags
            if (searchTagTerm) {
                const tagSearch = searchTagTerm.toLowerCase();
                const hasMatch = a.tags.some(tag => tag.toLowerCase().includes(tagSearch));
                if (!hasMatch) return false;
            }
            // Search by assignedTo username
            if (searchAssignedToTerm) {
                const searchLower = searchAssignedToTerm.toLowerCase();
                if (a.assignedTo) {
                    const user = users.find(u => u._id === a.assignedTo);
                    if (!user || !user.username.toLowerCase().includes(searchLower)) {
                        return false;
                    }
                } else {
                    return false;
                }
            }
            // Filter by type
            if (typeFilter && typeFilter !== "all") {
                if (a.type !== typeFilter) {
                    return false;
                }
            }
            return true;
        });

    // Drag and drop handlers: Reorders transactions in state only. Save on explicit "Save Position" click.
    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const activeIndex = transactions.findIndex((a) => a._id === active.id);
        const overIndex = transactions.findIndex((a) => a._id === over.id);

        if (activeIndex === -1 || overIndex === -1) return;

        const newTransactions = [...transactions];
        const [removed] = newTransactions.splice(activeIndex, 1);
        newTransactions.splice(overIndex, 0, removed);
        setTransactions(newTransactions);

        // Mark that changes need to be saved
        setIsSaveDisabled(false);
    };

    // Calculate totals from selected transactions: Computes income, expense, and net totals for selected items.
    const selectedTransactions = transactions.filter(a => selectedTransactionIds.has(a._id));
    const incomeTotal = selectedTransactions
        .filter(a => a.type === "income")
        .reduce((sum, a) => sum + a.amount, 0);

    const expenseTotal = selectedTransactions
        .filter(a => a.type === "expense")
        .reduce((sum, a) => sum + a.amount, 0);

    const netTotal = incomeTotal - expenseTotal;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        {selectedTransactionIds.size > 0 && (
                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <button className="inline-flex items-center justify-center rounded-lg border border-input bg-background px-3 py-1.5 text-sm font-medium hover:bg-accent hover:text-accent-foreground h-8">
                                            {selectedTransactionIds.size} selected
                                        </button>
                                    }
                                />
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={handleDeleteSelected}>
                                        Delete Selected
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                        <Button
                            variant="default"
                            size="sm"
                            disabled={isSaveDisabled}
                            onClick={handleSavePosition}
                            className="ml-2"
                        >
                            <Save className="h-4 w-4" />
                        </Button>
                        <div className="flex flex-wrap items-center gap-3">
                            <Input
                                placeholder="Title"
                                value={searchTitleTerm}
                                onChange={(e) => setSearchTitleTerm(e.target.value)}
                                className="h-8 w-32"
                            />
                            <Input
                                placeholder="Tags"
                                value={searchTagTerm}
                                onChange={(e) => setSearchTagTerm(e.target.value)}
                                className="h-8 w-32"
                            />
                            <Input
                                placeholder="Assignee"
                                value={searchAssignedToTerm}
                                onChange={(e) => setSearchAssignedToTerm(e.target.value)}
                                className="h-8 w-32"
                            />
                            <div className="flex items-center gap-1">
                                <select
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    className="h-8 w-24 rounded-md border border-input bg-background px-3 py-1 text-sm outline-none"
                                >
                                    <option value="">All</option>
                                    <option value="income">Income</option>
                                    <option value="expense">Expense</option>
                                </select>
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleAddTransaction}
                                className="ml-auto"
                            >
                                <Plus className="h-4 w-4 mr-1" />
                                transaction
                            </Button>
                            <div className="ml-auto flex items-center gap-4 text-sm">
                                <div className="text-green-600">
                                    in: {formatNumber(incomeTotal)}
                                </div>
                                <div className="text-red-600">
                                    ex: {formatNumber(expenseTotal)}
                                </div>
                                <div className="font-medium">
                                    net: {formatNumber(netTotal)}
                                </div>
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <DndContext onDragEnd={handleDragEnd}>
                        <SortableContext items={filteredTransactions.map(a => a._id)} strategy={verticalListSortingStrategy}>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-8 px-2 py-3 bg-cyan-50 hover:bg-muted">
                                            <input
                                                type="checkbox"
                                                className="h-4 w-4 accent-primary"
                                                checked={selectedTransactionIds.size > 0 && selectedTransactionIds.size === filteredTransactions.length}
                                                onChange={toggleSelectAll}
                                            />
                                        </TableHead>
                                        <TableHead className="w-8 px-2 py-3 bg-cyan-50 hover:bg-muted"></TableHead>
                                        <TableHead className="w-[25%] bg-cyan-50 hover:bg-muted">Title</TableHead>
                                        <TableHead className="w-[15%] bg-cyan-50 hover:bg-muted">Tags</TableHead>
                                        <TableHead className="w-[15%] text-center bg-cyan-50 hover:bg-muted">Stat</TableHead>
                                        <TableHead className="w-[10%] text-right bg-cyan-50 hover:bg-muted">Amount</TableHead>
                                        <TableHead className="w-[12%] text-right bg-cyan-50 hover:bg-muted">exDate</TableHead>
                                        <TableHead className="w-[10%] bg-cyan-50 hover:bg-muted">AsgTo</TableHead>
                                        <TableHead className="w-[15%] bg-emerald-50 hover:bg-muted">actTitle</TableHead>
                                        <TableHead className="w-[10%] text-right bg-emerald-50 hover:bg-muted">actAmount</TableHead>
                                        <TableHead className="w-[10%] text-right bg-emerald-50 hover:bg-muted">actDate</TableHead>
                                        </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredTransactions.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={11} className="py-8 text-center text-muted-foreground">
                                                No transaction items found
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredTransactions.flatMap((transaction) => {
                                            const actualsForTxn = getTransactionActuals(transaction._id);
                                            const hasActuals = actualsForTxn.length > 0;

                                            if (!hasActuals) {
                                                return (
                                                    <TransactionSortableRow
                                                        key={transaction._id}
                                                        transaction={transaction}
                                                        isSelected={selectedTransactionIds.has(transaction._id)}
                                                        onSelect={(t) => {}}
                                                        onCheckboxChange={(tid, checked) => {
                                                            const newSet = new Set(selectedTransactionIds);
                                                            if (checked) {
                                                                newSet.add(tid);
                                                            } else {
                                                                newSet.delete(tid);
                                                            }
                                                            setSelectedTransactionIds(newSet);
                                                        }}
                                                        actual={undefined}
                                                        actualIndex={-1}
                                                        actualsLength={0}
                                                        getAssignedUsername={getAssignedUsername}
                                                        onEditTransaction={handleEditTransaction}
                                                        users={users}
                                                    />
                                                );
                                            }

                                            return actualsForTxn.map((actual, index) => (
                                                <SortableTransactionRow
                                                    key={index === 0 ? transaction._id : actual._id}
                                                    transaction={transaction}
                                                    isSelected={selectedTransactionIds.has(transaction._id)}
                                                    onSelect={(t) => {}}
                                                    onCheckboxChange={(tid, checked) => {
                                                        const newSet = new Set(selectedTransactionIds);
                                                        if (checked) {
                                                            newSet.add(tid);
                                                        } else {
                                                            newSet.delete(tid);
                                                        }
                                                        setSelectedTransactionIds(newSet);
                                                    }}
                                                    actual={actual}
                                                    actualIndex={index}
                                                    actualsLength={actualsForTxn.length}
                                                    getAssignedUsername={getAssignedUsername}
                                                    onEditTransaction={handleEditTransaction}
                                                    users={users}
                                                />
                                            ));
                                        })
                                    )}
                                </TableBody>
                            </Table>
                        </SortableContext>
                    </DndContext>
                </CardContent>
            </Card>
        </div>
    );
}

export default TabTransaction;