import { useState, useEffect, cloneElement } from "react";
import * as React from "react";
import { Link } from "react-router-dom";
import { DndContext } from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast, successToast, errorToast } from "@/lib/toast";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { transactionService, type TransactionItem } from "@/services/transaction";
import { projectService, type Project } from "@/services/project";
import { userService, type User } from "@/services/user";

import { Table, TableBody, TableCell, TableRow, TableHead, TableHeader } from "@/components/ui/table";
import { formatNumber, formatDate } from "@/utils/formatters";
import { TypeBadge } from "@/components/TypeBadge";
import { DoneBadge } from "@/components/DoneBadge";
import { actualService, type ActualItem } from "@/services/actual";
import { EditActualForm } from "./EditActualForm";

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

// Sortable row component for DnD: Wraps a table row with drag-and-drop functionality using dnd-kit.
function ActualSortableRow({ id, children, disabled }: { id: string; children: React.ReactNode; disabled?: boolean }) {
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

interface TabActualProps {
    projectId: string;
}

// TabActual component: Displays and manages actual budget items with sorting, filtering, selection, and CRUD operations.
export function TabActual({ projectId }: TabActualProps) {
    const [actuals, setActuals] = useState<ActualItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingActual, setEditingActual] = useState<ActualItem | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    // Selected items state
    const [selectedActualIds, setSelectedActualIds] = useState<Set<string>>(new Set<string>());

    // Clone to transaction modal state
    const [isCloneModalOpen, setIsCloneModalOpen] = useState(false);
    const [cloneActuals, setCloneActuals] = useState<ActualItem[]>([]);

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

    // Connect to transaction modal state
    const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
    const [projects, setProjects] = useState<Project[]>([]);
    const [projectSearchTerm, setProjectSearchTerm] = useState("");
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
    const [transactions, setTransactions] = useState<TransactionItem[]>([]);
    const [transactionSearchTerm, setTransactionSearchTerm] = useState("");
    const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);
    const [isLoadingProjects, setIsLoadingProjects] = useState(false);
    const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);

    // Filter projects by search term
    const filteredProjects = projects.filter((p) =>
        p.title.toLowerCase().includes(projectSearchTerm.toLowerCase()) ||
        p.code.toLowerCase().includes(projectSearchTerm.toLowerCase())
    );

    // Filter transactions by search term
    const filteredTransactions = transactions.filter((t) =>
        t.title.toLowerCase().includes(transactionSearchTerm.toLowerCase())
    );

    // Load actual data: Fetches actual items, project data, and users. Sets loading state on error.
    const loadData = async () => {
        try {
            const [actualsWithInfo, projectData] = await Promise.all([
                actualService.fetchActualsWithBudget(projectId),
                projectService.fetchProjectById(projectId)
            ]);
            // Sort actuals by project.arrActual order, keeping unassigned ones at the end
            const actualsSorted = actualsWithInfo.sort((a, b) => {
                const indexA = projectData.arrActual.indexOf(a._id);
                const indexB = projectData.arrActual.indexOf(b._id);
                if (indexA === -1 && indexB === -1) return 0;
                if (indexA === -1) return 1;
                if (indexB === -1) return -1;
                return indexA - indexB;
            });
            setActuals(actualsSorted);
            if (!usersLoaded) {
                const usersData = await userService.fetchUsers();
                setUsers(Array.isArray(usersData) ? usersData : ((usersData as any).data || []));
                setUsersLoaded(true);
            }
            setIsSaveDisabled(true);
        } catch (error: any) {
            console.error("Failed to load actuals:", error);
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

    // Toggle single actual selection: Adds or removes an actual ID from the selected set.
    const toggleSelectActual = (actualId: string) => {
        const newSet = new Set(selectedActualIds);
        newSet.has(actualId) ? newSet.delete(actualId) : newSet.add(actualId);
        setSelectedActualIds(newSet);
    };

    // Toggle select all filtered actuals: Selects all filtered items or clears selection if all are already selected.
    const toggleSelectAll = () => {
        if (selectedActualIds.size === filteredActuals.length) {
            setSelectedActualIds(new Set<string>());
        } else {
            setSelectedActualIds(new Set(filteredActuals.map(a => a._id)));
        }
    };

    // Open clone modal: Prepare selected actuals for cloning to transactions.
    const openCloneModal = () => {
        const allSelected = actuals.filter(a => selectedActualIds.has(a._id));
        const actualsToClone = allSelected.filter(a => !a.transaction && a.cluster);
        const skippedCount = allSelected.length - actualsToClone.length;

        if (skippedCount > 0) {
            toast({
                title: "Some items skipped",
                description: `${skippedCount} selected actual(s) have no cluster or already have transactions connected and will not be cloned.`,
                type: "warning",
            });
        }

        setCloneActuals(actualsToClone);
        setIsCloneModalOpen(true);
    };

    // Close clone modal: Reset state and close.
    const closeCloneModal = () => {
        setIsCloneModalOpen(false);
        setCloneActuals([]);
    };

    // Clone selected actuals to transactions: Creates transaction entries from actual items.
    const handleCloneToTransaction = async () => {
        if (cloneActuals.length === 0) {
            toast({
                title: "Error",
                description: "No actuals selected for cloning",
                type: "error",
            });
            return;
        }

        try {
            // Get the current user from localStorage
            const storedUser = localStorage.getItem("user");
            const user = storedUser ? JSON.parse(storedUser) : null;
            if (!user || !user._id) {
                toast({
                    title: "Error",
                    description: "User not found. Please log in again.",
                    type: "error",
                });
                return;
            }

            const clonedTransactionIds: string[] = [];

            // Create a transaction for each selected actual
            for (const actual of cloneActuals) {
                const newTransaction = await transactionService.createTransaction({
                    title: actual.title,
                    note: actual.note || "",
                    tags: actual.tags.length > 0 ? actual.tags : undefined,
                    type: actual.type,
                    amount: actual.amount,
                    amountPaid: 0,
                    project: actual.project,
                    cluster: actual.cluster ?? null,
                    assignedTo: actual.assignedTo || null,
                    exDate: actual.exDate,
                    updatedBy: user._id,
                });

                clonedTransactionIds.push(newTransaction._id);

                // Push actualId to the new transaction's arrActual
                await transactionService.updateTransaction(newTransaction._id, {
                    arrActual: [actual._id],
                    updatedBy: user._id,
                });

                // Update actual to reference the new transaction
                await actualService.updateActual(actual._id, {
                    transaction: newTransaction._id,
                    updatedBy: user._id,
                });
            }

            toast({
                title: "Success",
                description: `Cloned ${clonedTransactionIds.length} actual(s) to transaction(s)`,
            });

            setIsCloneModalOpen(false);
            setCloneActuals([]);
            loadData();
        } catch (error: any) {
            const errorMessage = error?.response?.data?.error || "Failed to clone actuals to transactions";
            errorToast("Cloning failed", errorMessage);
        }
    };

    // Open connect modal: Loads projects and opens the modal.
    const openConnectModal = async () => {
        try {
            setIsLoadingProjects(true);
            const projectsData = await projectService.fetchProjects();
            setProjects(Array.isArray(projectsData) ? projectsData : ((projectsData as any).data || []));
            setSelectedProjectId(null);
            setSelectedTransactionId(null);
            setTransactions([]);
            setIsConnectModalOpen(true);
        } catch (error: any) {
            errorToast("Failed to load projects", error?.response?.data?.error || "Please try again");
        } finally {
            setIsLoadingProjects(false);
        }
    };

    // Load transactions for selected project.
    const handleProjectSelect = async (event: React.ChangeEvent<HTMLSelectElement>) => {
        const projectId = event.target.value;
        try {
            setSelectedProjectId(projectId);
            setTransactionSearchTerm("");
            setSelectedTransactionId("");
            setIsLoadingTransactions(true);

            // Get the selected project to access its arrTransaction
            const selectedProject = projects.find(p => p._id === projectId);
            const projectActuals = Array.from(selectedActualIds);

            if (selectedProject && selectedProject.arrTransaction && selectedProject.arrTransaction.length > 0) {
                // Fetch transactions using the project's arrTransaction list
                const txnList = await Promise.all(
                    selectedProject.arrTransaction.map(async (txnId: string) => {
                        try {
                            const res = await fetch(import.meta.env.VITE_API_URL + `/api/transactions/${txnId}`);
                            if (res.ok) {
                                const data = await res.json();
                                return data;
                            }
                            return null;
                        } catch {
                            return null;
                        }
                    })
                );
                // Filter out nulls (failed requests or deleted transactions)
                const validTransactions = txnList.filter(Boolean) as TransactionItem[];
                setTransactions(validTransactions);

                // Pre-select transaction if only one exists and no transaction is already connected
                if (validTransactions.length === 1 && projectActuals.length > 0) {
                    const actual = actuals.find(a => a._id === projectActuals[0]);
                    if (!actual?.transaction && validTransactions[0]?._id) {
                        setSelectedTransactionId(validTransactions[0]._id);
                    }
                }
            } else {
                setTransactions([]);
                setSelectedTransactionId(null);
            }
        } catch (error: any) {
            errorToast("Failed to load transactions", error?.response?.data?.error || "Please try again");
        } finally {
            setIsLoadingTransactions(false);
        }
    };

    // Connect actuals to transaction: Updates both actuals and transaction with the connection.
    const handleConnect = async () => {
        if (!selectedProjectId || !selectedTransactionId || selectedActualIds.size === 0) {
            toast({
                title: "Error",
                description: "Please select a project, transaction, and at least one actual",
                type: "error",
            });
            return;
        }

        const actualIds = Array.from(selectedActualIds);
        const transaction = transactions.find(t => t._id === selectedTransactionId);

        if (!transaction) {
            toast({
                title: "Error",
                description: "Invalid transaction selection",
                type: "error",
            });
            return;
        }

        // Get the current user from localStorage
        const storedUser = localStorage.getItem("user");
        const user = storedUser ? JSON.parse(storedUser) : null;
        if (!user || !user._id) {
            toast({
                title: "Error",
                description: "User not found. Please log in again.",
                type: "error",
            });
            return;
        }

        try {
            // Update each actual with the transaction ID
            await Promise.all(actualIds.map(id =>
                actualService.updateActual(id, { transaction: selectedTransactionId })
            ));

            // Update the transaction with arrActual containing all selected actual IDs
            const existingArrActual = transaction.arrActual || [];
            const newArrActual = [...new Set([...existingArrActual, ...actualIds])];
            await transactionService.updateTransaction(selectedTransactionId, {
                arrActual: newArrActual,
                updatedBy: user._id,
            });

            toast({
                title: "Success",
                description: `Connected ${actualIds.length} actual(s) to transaction "${transaction.title}"`,
            });

            setIsConnectModalOpen(false);
            setSelectedProjectId(null);
            setSelectedTransactionId(null);
            setTransactions([]);
            loadData();
        } catch (error: any) {
            const errorMessage = error?.response?.data?.error || "Failed to connect actuals to transaction";
            errorToast("Connection failed", errorMessage);
        }
    };

    // Close connect modal: Resets state and closes.
    const closeConnectModal = () => {
        setIsConnectModalOpen(false);
        setSelectedProjectId(null);
        setProjectSearchTerm("");
        setSelectedTransactionId(null);
        setTransactionSearchTerm("");
        setProjects([]);
        setTransactions([]);
    };



    // Delete selected actuals: Validates no transactions are connected, confirms deletion, then removes all selected items.
    const handleDeleteSelected = async () => {
        if (selectedActualIds.size === 0) {
            toast({
                title: "Error",
                description: "No actuals selected",
                type: "error",
            });
            return;
        }

        // Check if any selected actuals have transactions connected
        const actualsToDelete = Array.from(selectedActualIds).map(id =>
            actuals.find(a => a._id === id)
        ).filter(Boolean) as ActualItem[];

        const actualsWithTransaction = actualsToDelete.filter(a =>
            a.transaction !== undefined && a.transaction !== null
        );

        if (actualsWithTransaction.length > 0) {
            toast({
                title: "Cannot delete",
                description: `Cannot delete ${actualsWithTransaction.length} actual(s) because they have transactions connected. Remove the transaction connection first.`,
                type: "error",
            });
            return;
        }

        if (!window.confirm(`Delete ${selectedActualIds.size} selected actual item(s)?`)) {
            return;
        }

        try {
            await Promise.all(Array.from(selectedActualIds).map(id => actualService.deleteActual(id)));
            toast({
                title: "Success",
                description: `${selectedActualIds.size} actual(s) deleted successfully`,
            });
            setSelectedActualIds(new Set<string>());
            loadData();
        } catch (error: any) {
            const errorMessage = error?.response?.data?.error || "Failed to delete actuals";
            toast({
                title: "Error",
                description: errorMessage,
                type: "error",
            });
        }
    };

    // Edit actual: Opens the edit modal for a specific actual item.
    const handleEditActual = (actual: ActualItem) => {
        setEditingActual(actual);
        setIsEditModalOpen(true);
    };

    // Edit actual success handler: Closes modal, clears editing state, and reloads data.
    const handleEditActualSuccess = () => {
        setIsEditModalOpen(false);
        setEditingActual(null);
        loadData();
    };

    // Save position: Updates project.arrActual with current actual order.
    const handleSavePosition = async () => {
        try {
            await projectService.updateProject(projectId, { arrActual: actuals.map(a => a._id) });
            successToast("Position saved", "Actual order has been saved");
            setIsSaveDisabled(true);
        } catch (error: any) {
            const errorMessage = error?.response?.data?.error || "Failed to save position";
            errorToast("Failed to save", errorMessage);
        }
    };

    // Apply filters: Filters actuals by title, tags, assignedTo, type. Does NOT sort - uses project.arrActual order.
    const filteredActuals = actuals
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

    // Drag and drop handlers: Reorders actuals in state only. Save on explicit "Save Position" click.
    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const activeIndex = actuals.findIndex((a) => a._id === active.id);
        const overIndex = actuals.findIndex((a) => a._id === over.id);

        if (activeIndex === -1 || overIndex === -1) return;

        const newActuals = [...actuals];
        const [removed] = newActuals.splice(activeIndex, 1);
        newActuals.splice(overIndex, 0, removed);
        setActuals(newActuals);

        // Mark that changes need to be saved
        setIsSaveDisabled(false);
    };

    // Calculate totals from selected actuals: Computes income, expense, and net totals for selected items.
    const selectedActuals = actuals.filter(a => selectedActualIds.has(a._id));
    const incomeTotal = selectedActuals
        .filter(a => a.type === "income")
        .reduce((sum, a) => sum + a.amount, 0);

    const expenseTotal = selectedActuals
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
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                variant="default"
                                size="sm"
                                disabled={isSaveDisabled}
                                onClick={handleSavePosition}
                                className="ml-2"
                            >
                                <Save className="h-4 w-4" />
                            </Button>
                            {selectedActualIds.size > 0 && (
                                <>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger
                                            render={
                                                <button className="inline-flex items-center justify-center rounded-lg border border-input bg-background px-4 py-1.5 text-sm font-medium hover:bg-accent hover:text-accent-foreground h-8">
                                                    {selectedActualIds.size} selected
                                                </button>
                                            }
                                        />
                                        <DropdownMenuContent align="end" className="min-w-[200px]">
                                            <DropdownMenuItem onClick={openConnectModal}>
                                                Connect to Transaction
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={openCloneModal}>
                                                Clone to Transaction
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={handleDeleteSelected} className="text-red-600 dark:text-red-500 font-bold">
                                                Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </>
                            )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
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
                        <SortableContext items={filteredActuals.map(a => a._id)} strategy={verticalListSortingStrategy}>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-8 px-2 py-3 bg-cyan-50 hover:bg-muted">
                                            <input
                                                type="checkbox"
                                                className="h-4 w-4 accent-primary"
                                                checked={selectedActualIds.size > 0 && selectedActualIds.size === filteredActuals.length}
                                                onChange={toggleSelectAll}
                                            />
                                        </TableHead>
                                        <TableHead className="w-8 px-2 py-3 bg-cyan-50 hover:bg-muted"></TableHead>
                                        <TableHead className="w-[20%] bg-cyan-50 hover:bg-muted">Title</TableHead>
                                        <TableHead className="w-[17%] bg-cyan-50 hover:bg-muted">Tags</TableHead>
                                        <TableHead className="w-[6%] text-center bg-cyan-50 hover:bg-muted">Stat</TableHead>
                                        <TableHead className="w-[15%] text-right bg-cyan-50 hover:bg-muted">Amount</TableHead>
                                        <TableHead className="w-[6%] text-right bg-cyan-50 hover:bg-muted">exDate</TableHead>
                                        <TableHead className="w-[10%] bg-cyan-50 hover:bg-muted">AsgTo</TableHead>
                                        <TableHead className="w-[15%] border-l-2 border-border bg-cyan-50 hover:bg-muted">Transaction</TableHead>
                                        <TableHead className="w-[11%] text-right bg-cyan-50 hover:bg-muted">trxAmount</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredActuals.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={10} className="py-8 text-center text-muted-foreground">
                                                No actual items found
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredActuals.map((actual) => (
                                            <ActualSortableRow key={actual._id} id={actual._id} disabled={false}>
                                                <TableCell className="w-8 px-2 py-3 text-left hover:bg-muted">
                                                    <input
                                                        type="checkbox"
                                                        className="h-4 w-4 accent-primary"
                                                        checked={selectedActualIds.has(actual._id)}
                                                        onChange={() => toggleSelectActual(actual._id)}
                                                        onPointerDown={(e) => {
                                                            e.stopPropagation();
                                                        }}
                                                    />
                                                </TableCell>
                                                <GrabHandle />
                                                <TableCell className="w-[20%] py-3 hover:bg-muted">
                                                    <span
                                                        className="font-medium cursor-pointer hover:text-primary transition-colors"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleEditActual(actual);
                                                        }}
                                                        title="Click to edit"
                                                    >
                                                        {actual.title}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="py-3 hover:bg-muted">
                                                    <div className="flex flex-col gap-0.5">
                                                        {actual.tags && actual.tags.length > 0 ? (
                                                            actual.tags.map((tag, idx) => (
                                                                <span key={idx} className="text-muted-foreground truncate text-xs" title={tag}>
                                                                    {tag}
                                                                </span>
                                                            ))
                                                        ) : (
                                                            <span className="text-muted-foreground">—</span>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-center py-3 hover:bg-muted">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <TypeBadge type={actual.type} />
                                                        <DoneBadge done={actual.done} />
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right py-3 hover:bg-muted">
                                                    <span className="font-medium">{formatNumber(actual.amount)}</span>
                                                </TableCell>
                                                <TableCell className="text-right py-3 hover:bg-muted">
                                                    <span className="truncate text-xs">{formatDate(actual.exDate)}</span>
                                                </TableCell>
                                                <TableCell className="py-3 hover:bg-muted text-sm">
                                                    {actual.assignedTo ? (
                                                        <span className="font-medium text-muted-foreground">
                                                            {getAssignedUsername(actual.assignedTo)}
                                                        </span>
                                                    ) : (
                                                        <span className="text-muted-foreground">—</span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="border-l-2 border-border py-3 hover:bg-muted text-sm">
                                                    {actual.transaction ? (
                                                        <div className="flex flex-col gap-1">
                                                            <Link
                                                                to={`/transactions/${actual.transaction.id}`}
                                                                className="text-primary hover:underline font-medium"
                                                            >
                                                                {actual.transaction.title}
                                                            </Link>
                                                            <span className="text-xs italic text-muted-foreground">
                                                                {actual.transaction.project.title || "—"}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-muted-foreground">—</span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right py-3 hover:bg-muted">
                                                    {actual.transaction && actual.transaction.amount !== undefined ? (
                                                        <span className="text-sm font-medium">
                                                            {formatNumber(actual.transaction.amount)}
                                                        </span>
                                                    ) : (
                                                        <span className="text-muted-foreground">—</span>
                                                    )}
                                                </TableCell>
                                            </ActualSortableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </SortableContext>
                    </DndContext>
                </CardContent>
            </Card>
            <EditActualForm
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setEditingActual(null);
                }}
                onSuccess={handleEditActualSuccess}
                actual={editingActual}
            />

            {/* Connect to Transaction Modal */}
            <Dialog open={isConnectModalOpen} onOpenChange={closeConnectModal}>
                <DialogContent className="sm:max-w-3xl max-h-[90vh]">
                    <DialogHeader>
                        <DialogTitle>Connect Actuals to Transaction</DialogTitle>
                        <DialogDescription>
                            Connect {selectedActualIds.size} selected actual(s) to a transaction
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex h-[500px] gap-4 py-4">
                        {/* Left Column: Project Selection */}
                        <div className="flex-1 flex flex-col space-y-2 border-r border-border pr-4">
                            <label className="text-sm font-medium leading-none">
                                Select Project
                            </label>
                            <Input
                                placeholder="Search projects..."
                                value={projectSearchTerm}
                                onChange={(e) => setProjectSearchTerm(e.target.value)}
                                className="h-9"
                            />
                            <select
                                className="flex-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 overflow-y-auto"
                                value={selectedProjectId || ""}
                                onChange={(e) => handleProjectSelect(e)}
                                disabled={isLoadingProjects}
                                size={15}
                            >
                                {filteredProjects.map((project) => (
                                    <option key={project._id} value={project._id}>
                                        {project.code} - {project.title}
                                    </option>
                                ))}
                            </select>
                            {isLoadingProjects && (
                                <p className="text-xs text-muted-foreground">Loading projects...</p>
                            )}
                        </div>

                        {/* Right Column: Transaction Selection */}
                        <div className="flex-1 flex flex-col space-y-2">
                            <label className="text-sm font-medium leading-none">
                                Select Transaction
                            </label>
                            <Input
                                placeholder="Search transactions..."
                                value={transactionSearchTerm}
                                onChange={(e) => setTransactionSearchTerm(e.target.value)}
                                className="h-9"
                                disabled={!selectedProjectId}
                            />
                            <select
                                className="flex-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 overflow-y-auto"
                                value={selectedTransactionId || ""}
                                onChange={(e) => setSelectedTransactionId(e.target.value)}
                                disabled={!selectedProjectId || isLoadingTransactions}
                                size={15}
                            >
                                {filteredTransactions.length === 0 ? (
                                    <option value="" disabled>No transactions available</option>
                                ) : (
                                    filteredTransactions.map((txn) => (
                                        <option key={txn._id} value={txn._id}>
                                            {txn.title} ({txn.type === "income" ? "+" : "-"}{formatNumber(txn.amount)})
                                        </option>
                                    ))
                                )}
                            </select>
                            {isLoadingTransactions && (
                                <p className="text-xs text-muted-foreground">Loading transactions...</p>
                            )}
                        </div>
                    </div>

                    <DialogFooter className="flex-row justify-end gap-2 sm:flex-row">
                        <Button variant="outline" onClick={closeConnectModal}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleConnect}
                            disabled={!selectedProjectId || !selectedTransactionId}
                        >
                            Connect
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Clone to Transaction Confirmation Modal */}
            <Dialog open={isCloneModalOpen} onOpenChange={closeCloneModal}>
                <DialogContent className="sm:max-w-lg max-h-[90vh]">
                    <DialogHeader>
                        <DialogTitle>Clone to Transaction</DialogTitle>
                        <DialogDescription>
                            Create transaction entries from {cloneActuals.length} selected actual item(s).
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-4 space-y-4 max-h-[50vh] overflow-y-auto">
                        {cloneActuals.map((actual) => (
                            <div key={actual._id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/30">
                                <div className="flex flex-col">
                                    <span className="font-medium text-sm">{actual.title}</span>
                                    <span className="text-xs text-muted-foreground">
                                        {actual.type === "income" ? "Income" : "Expense"} • {formatNumber(actual.amount)}
                                    </span>
                                </div>
                                <span className="text-xs text-muted-foreground">
                                    {formatDate(actual.exDate)}
                                </span>
                            </div>
                        ))}
                    </div>

                    <DialogFooter className="flex-row justify-end gap-2 sm:flex-row">
                        <Button variant="outline" onClick={closeCloneModal}>
                            Cancel
                        </Button>
                        <Button onClick={handleCloneToTransaction}>
                            Create Transactions
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export default TabActual;
