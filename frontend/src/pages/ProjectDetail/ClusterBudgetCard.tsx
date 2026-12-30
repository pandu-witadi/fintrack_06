import {
    Card,
    CardContent,
    CardHeader,
    CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getTypeCircle, formatNumber, formatDate } from "@/utils/formatters";
import {
    GripVertical,
    Trash2Icon,
    ChevronDown,
    ChevronUp,
    PlusIcon,
    MoreHorizontal,
    Save
} from "lucide-react";
import {
    DndContext,
    useSensor,
    useSensors,
    PointerSensor,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import {
    SortableContext,
    arrayMove,
    verticalListSortingStrategy,
    useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
} from "@/components/ui/table";
import { TypeBadge } from "@/components/TypeBadge";
import { DoneBadge } from "@/components/DoneBadge";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { type Cluster, type BudgetRow } from "@/services/cluster";
import { useState, useEffect } from "react";
import { successToast, errorToast, confirmToast } from "@/lib/toast";
import { clusterService } from "@/services/cluster";
import { actualService } from "@/services/actual";
import { cn } from "cn";
import { userService, type User } from "@/services/user";
import { useAuth } from "@/contexts/AuthProvider";

interface ClusterBudgetCardProps {
    cluster: Cluster;
    budgets: BudgetRow[];
    onDelete: (clusterId: string) => void;
    onEdit?: (cluster: Cluster) => void;
    onAddBudget?: (clusterId: string, cluster: Cluster) => void;
    onEditBudget?: (budget: BudgetRow) => void;
    onEditActual?: (actual: { id: string; title: string; amount: number; exDate: string; budget: string; cluster: string; project: string; assignedTo?: string | null }) => void;
    onRegisterActual?: (budget: { id: string; title: string; note?: string; tags: string[]; done: boolean; type: "income" | "expense"; amount: number; exDate: string; budget: string; project: string; assignedTo?: string | null }) => void;
    onBudgetsChange?: (updatedBudgets: BudgetRow[]) => void;
    projectId: string;
    // Drag handle props from SortableClusterItem
    setNodeRef?: (element: HTMLElement | null) => void;
    dragAttributes?: {
        attributes: Record<string, any>;
        listeners: Record<string, any>;
    };
}

// SortableBudgetRow: Renders a budget or actual row with drag-handle support, handles budget headers spanning multiple actual rows.
const SortableBudgetRow = ({ budget, cluster, isSelected, onSelect, onCheckboxChange, actual, actualIndex, actualsLength, onEditActual, users }: {
    budget: BudgetRow;
    cluster: Cluster;
    isSelected?: boolean;
    onSelect?: (budget: BudgetRow) => void;
    onCheckboxChange?: (budgetId: string, checked: boolean) => void;
    actual?: { id: string; title: string; amount: number; exDate: string; assignedTo?: string | null };
    actualIndex: number;
    actualsLength: number;
    onEditActual?: (actual: { id: string; title: string; amount: number; exDate: string; budget: string; cluster: string; project: string; assignedTo?: string | null }) => void;
    users: User[];
}) => {
    // Get assigned username: Returns the username for a given user ID, or empty string if not found.
    const getAssignedUsername = (assignedTo: string | null): string => {
        if (!assignedTo) return "";
        const user = users.find(u => u._id === assignedTo);
        return user ? user.username : "";
    };
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: actual && actualIndex === 0 ? budget.id : (actual?.id || budget.id) });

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
                    {/* Shared budget cells that span across all actual rows */}
                    {actualIndex === 0 && (
                        <>
                            <td className="p-1 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5" rowSpan={actualsLength}>
                                <div
                                    className="h-2 w-2 rounded-full bg-muted-foreground/30 cursor-grab active:cursor-grabbing"
                                    {...attributes}
                                    {...listeners}
                                ></div>
                            </td>
                            <td className="p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5" rowSpan={actualsLength}>
                                <input
                                    type="checkbox"
                                    checked={isSelected || false}
                                    onChange={(e) => {
                                        e.stopPropagation();
                                        onCheckboxChange?.(budget.id, e.target.checked);
                                    }}
                                    className="rounded border-gray-300 text-primary focus:ring-primary"
                                />
                            </td>
                            <td className="p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5" rowSpan={actualsLength}>
                                <div
                                    className="font-medium truncate cursor-pointer hover:text-primary transition-colors"
                                    title={budget.title}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onSelect?.(budget);
                                    }}
                                >
                                    {budget.title}
                                </div>
                            </td>
                            <td className="p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5" rowSpan={actualsLength}>
                                <div className="flex flex-col gap-0.5">
                                    {budget.tags.map((tag, idx) => (
                                        <span key={idx} className="text-muted-foreground truncate text-xs" title={tag}>
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </td>
                            <td className="p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5" rowSpan={actualsLength}>
                                <div className="flex gap-1">
                                    <TypeBadge type={budget.type} />
                                    <DoneBadge done={budget.done} />
                                </div>
                            </td>
                            <td className="text-right font-medium p-2 align-middle" rowSpan={actualsLength}>
                                {formatNumber(budget.amount)}
                            </td>
                        </>
                    )}
                    {/* Actual row cells - rendered for all actual rows */}
                    <td className="p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5 pl-4 border-l-2 border-border">
                        <div
                            className="font-medium truncate cursor-pointer hover:text-primary transition-colors"
                            title={actual.title}
                            onClick={(e) => {
                                e.stopPropagation();
                                if (onEditActual && actual && cluster) {
                                    onEditActual({
                                        id: actual.id,
                                        title: actual.title,
                                        amount: actual.amount,
                                        exDate: actual.exDate,
                                        budget: budget.id,
                                        cluster: cluster._id,
                                        project: cluster.project,
                                        assignedTo: actual.assignedTo || null
                                    });
                                }
                            }}
                        >
                            {actual.title}
                        </div>
                        {actual.assignedTo && (
                            <div className="mt-1 text-xs italic text-muted-foreground">
                                {getAssignedUsername(actual.assignedTo)}
                            </div>
                        )}
                    </td>
                    <td className="text-right p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5">
                        {formatNumber(actual.amount)}
                    </td>
                    <td className="text-right p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5">
                        <span className="text-xs text-muted-foreground">{formatDate(actual.exDate)}</span>
                    </td>
                </tr>
            ) : (
                // Render budget-only row (no actuals)
                <tr
                    ref={setNodeRef}
                    style={style}
                    data-slot="table-row"
                    data-selected={isSelected}
                    className={cn(
                        "border-b transition-colors hover:bg-muted data-[selected=true]:bg-muted cursor-default",
                    )}
                >
                    <td className="p-1 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5">
                        <div
                            className="h-2 w-2 rounded-full bg-muted-foreground/30 cursor-grab active:cursor-grabbing"
                            {...attributes}
                            {...listeners}
                        ></div>
                    </td>
                    <td className="p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5">
                        <input
                            type="checkbox"
                            checked={isSelected || false}
                            onChange={(e) => {
                                e.stopPropagation();
                                onCheckboxChange?.(budget.id, e.target.checked);
                            }}
                            className="rounded border-gray-300 text-primary focus:ring-primary"
                        />
                    </td>
                    <td className="p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5">
                        <div
                            className="font-medium truncate cursor-pointer hover:text-primary transition-colors"
                            title={budget.title}
                            onClick={(e) => {
                                e.stopPropagation();
                                onSelect?.(budget);
                            }}
                        >
                            {budget.title}
                        </div>
                    </td>
                    <td className="p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5">
                        <div className="flex flex-col gap-0.5">
                            {budget.tags.map((tag, idx) => (
                                <span key={idx} className="text-muted-foreground truncate text-xs" title={tag}>
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </td>
                    <td className="p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-0.5">
                        <div className="flex gap-1">
                            <TypeBadge type={budget.type} />
                            <DoneBadge done={budget.done} />
                        </div>
                    </td>
                    <td className="text-right font-medium p-2 align-middle">
                        {formatNumber(budget.amount)}
                    </td>
                </tr>
            )}
        </>
    );
};

// ClusterBudgetCard: Displays a cluster with its budgets and actuals, handles budget sorting, selection, clone/delete actions.
export const ClusterBudgetCard = ({ cluster, budgets, onDelete, onEdit, onAddBudget, onEditBudget, onEditActual, onRegisterActual, onBudgetsChange, projectId, setNodeRef: _setNodeRef, dragAttributes }: ClusterBudgetCardProps) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const [selectedBudgets, setSelectedBudgets] = useState<Set<string>>(new Set());
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [budgetsLocal, setBudgetsLocal] = useState<BudgetRow[]>(budgets);
    const [users, setUsers] = useState<User[]>([]);
    const { user } = useAuth();

    // Fetch clusters: Reloads budget data from API and notifies parent of budget changes via callback.
    const fetchClusters = async () => {
        try {
            const data = await clusterService.fetchBudgetData(cluster.project);
            onBudgetsChange?.(data.clusters.find(c => c._id === cluster._id)?.budgets || []);
        } catch (error) {
            console.error("[TAB BUDGET] Failed to fetch clusters:", error);
        }
    };

    // Use drag props if provided (cluster-level drag)
    const clusterDragHandlers = dragAttributes || { attributes: {}, listeners: {} };

    const sensors = useSensors(
        useSensor(PointerSensor)
    );

    useEffect(() => {
        setBudgetsLocal(budgets);
    }, [budgets]);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const usersData = await userService.fetchUsers();
                setUsers(Array.isArray(usersData) ? usersData : (usersData && (usersData as any).data) || []);
            } catch (error) {
                console.error("Failed to fetch users:", error);
            }
        };
        fetchUsers();
    }, []);

    // Toggle expanded state: Expands or collapses the cluster card to show/hide budget rows.
    const toggleExpanded = () => {
        setIsExpanded(!isExpanded);
    };

    // Handle budget selection: Triggers parent callback for editing a selected budget.
    const handleBudgetSelect = (budget: BudgetRow) => {
        onEditBudget?.(budget);
    };

    // Handle checkbox change: Updates the set of selected budget IDs.
    const handleCheckboxChange = (budgetId: string, checked: boolean) => {
        const newSelected = new Set(selectedBudgets);
        if (checked) {
            newSelected.add(budgetId);
        } else {
            newSelected.delete(budgetId);
        }
        setSelectedBudgets(newSelected);
    };

    // Handle header checkbox change: Selects or clears all budgets in the cluster.
    const handleHeaderCheckboxChange = (checked: boolean) => {
        if (checked) {
            setSelectedBudgets(new Set(budgets.map(b => b.id)));
        } else {
            setSelectedBudgets(new Set());
        }
    };

    // Handle budget selected action (delete/clone): Validates no actuals attached for delete, clones selected budgets to actual entries.
    const handleBudgetSelected = async (action: 'delete' | 'clone' | 'register') => {
        if (action === 'register') {
            // Register single budget - only allow if exactly one budget is selected
            if (selectedBudgets.size !== 1) {
                errorToast("Register actual", "Please select exactly one budget to register.")
                return
            }
            const budgetId = Array.from(selectedBudgets)[0]
            const budget = budgets.find(b => b.id === budgetId)
            if (budget) {
                onRegisterActual?.({ id: budget.id, title: budget.title, note: budget.note, tags: budget.tags, done: budget.done, type: budget.type, amount: budget.amount, exDate: new Date().toISOString().split("T")[0], budget: budget.id, project: projectId })
                setSelectedBudgets(new Set())
            }
            return
        }

        const selectedIds = Array.from(selectedBudgets);
        if (selectedIds.length === 0) return;

        if (action === 'delete') {
            const budgetsWithActuals = budgets.filter(b => selectedBudgets.has(b.id) && b.arrActual && b.arrActual.length > 0);
            const budgetsToDelete = budgets.filter(b => selectedBudgets.has(b.id) && (!b.arrActual || b.arrActual.length === 0));

            if (budgetsWithActuals.length > 0) {
                errorToast("Cannot delete", `${budgetsWithActuals.length} budget(s) have actual entries and cannot be deleted.`);
                return;
            }

            if (budgetsToDelete.length === 0) return;

            const confirmed = await confirmToast(
                "Delete selected budgets?",
                `Are you sure you want to delete ${budgetsToDelete.length} budget item(s)?`
            );

            if (!confirmed) return;

            try {
                await clusterService.deleteBudgets(budgetsToDelete.map(b => b.id));
                const remainingBudgets = budgets.filter(b => !selectedBudgets.has(b.id));
                setSelectedBudgets(new Set());
                onBudgetsChange?.(remainingBudgets);
                successToast("Budgets deleted", `${budgetsToDelete.length} budget(s) removed`);
            } catch (error) {
                errorToast("Failed to delete budgets", "Please try again");
            } finally {
                setDropdownOpen(false);
            }
        } else if (action === 'clone') {
            if (!user) {
                errorToast("Clone failed", "User not authenticated");
                return;
            }

            const confirmed = await confirmToast(
                "Clone to actual?",
                `Clone ${selectedIds.length} budget(s) to actual? This will create actual entries for each selected budget.`
            );

            if (!confirmed) return;

            try {
                await actualService.cloneBudgetsToActual(selectedIds, cluster.project, user._id);
                await fetchClusters();
                setSelectedBudgets(new Set());
                successToast("Cloned to actual", `${selectedIds.length} budget(s) cloned to actual`);
            } catch (error) {
                errorToast("Failed to clone", "Please try again");
            } finally {
                setDropdownOpen(false);
            }
        }
    };

    const allSelected = budgetsLocal.length > 0 && selectedBudgets.size === budgetsLocal.filter((b, i, arr) => arr.findIndex(x => x.id === b.id) === i).length;

    const canShowMenu = selectedBudgets.size > 0;

    // Budgets dragged and dropped: Reorders budgets locally and notifies parent of changes.
    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over) return;
        if (active.id !== over.id) {
            const oldIndex = budgetsLocal.findIndex((b) => b.id === active.id);
            const newIndex = budgetsLocal.findIndex((b) => b.id === over.id);
            const newBudgets = arrayMove(budgetsLocal, oldIndex, newIndex);
            setBudgetsLocal(newBudgets);
            onBudgetsChange?.(newBudgets);
        }
    };

    return (
        <Card className="mb-1 border border-border hover:border-primary transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 py-2">
                <div className="flex items-center gap-1 text-xs font-medium">
                    {!isExpanded && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-foreground h-6 w-6 cursor-grab active:cursor-grabbing"
                            title="Drag to reorder cluster"
                            {...clusterDragHandlers.attributes}
                            {...clusterDragHandlers.listeners}
                        >
                            <GripVertical className="h-4 w-4" />
                        </Button>
                    )}
                    {isExpanded && (
                        <div className="h-6 w-6" />
                    )}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-foreground h-6 w-6"
                        onClick={toggleExpanded}
                    >
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </Button>
                    {getTypeCircle(cluster.type)}
                    <span className="mx-1 text-muted-foreground">•</span>
                    <CardTitle
                        className="cursor-pointer hover:text-primary transition-colors"
                        onClick={(e) => {
                            e.stopPropagation();
                            onEdit?.(cluster);
                        }}
                    >
                        {cluster.title}
                    </CardTitle>
                </div>

                {canShowMenu && (
                    <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
                        <DropdownMenuTrigger
                            render={
                                <Button variant="ghost" size="sm" className="h-8 text-muted-foreground hover:text-foreground" onClick={(e) => e.stopPropagation()}>
                                    <MoreHorizontal className="h-4 w-4 mr-2" />
                                    {selectedBudgets.size} selected
                                </Button>
                            }
                        />
                        <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem
                                onClick={() => handleBudgetSelected('clone')}
                            >
                                <Save className="h-4 w-4 mr-2" />
                                Clone to actual
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={() => handleBudgetSelected('delete')}
                            >
                                <Trash2Icon className="h-4 w-4 mr-2" />
                                Delete
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => handleBudgetSelected('register')}
                            >
                                <PlusIcon className="h-4 w-4 mr-2" />
                                Register actual
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}

                <div className="flex items-center gap-1">
                    {onAddBudget && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 text-muted-foreground hover:text-foreground"
                            onClick={() => onAddBudget(cluster._id, cluster)}
                            title="Add budget"
                        >
                            <PlusIcon className="h-4 w-4" />budget
                        </Button>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => onDelete(cluster._id)} className="h-6 w-6">
                        <Trash2Icon className="h-4 w-4" />
                    </Button>
                </div>
            </CardHeader>
            {isExpanded && (
                <CardContent className="py-2">
                    {budgets.length === 0 ? (
                        <div className="space-y-2">
                            <div className="text-center text-xs text-muted-foreground py-4">
                                no budget
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-1">
                            <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
                                <SortableContext items={budgetsLocal.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                                    <Table>
                                        <TableHeader className="bg-emerald-50">
                                            <TableRow>
                                                <TableHead className="w-[30px] hover:bg-muted"></TableHead>
                                                <TableHead className="w-[50px] hover:bg-muted">
                                                    <input
                                                        type="checkbox"
                                                        checked={allSelected}
                                                        onChange={(e) => handleHeaderCheckboxChange(e.target.checked)}
                                                        className="rounded border-gray-300 text-primary focus:ring-primary"
                                                    />
                                                </TableHead>
                                                <TableHead className="w-[250px] hover:bg-muted">title</TableHead>
                                                <TableHead className="w-[150px] hover:bg-muted">tags</TableHead>
                                                <TableHead className="w-[120px] hover:bg-muted">stat</TableHead>
                                                <TableHead className="w-[120px] text-right hover:bg-muted">amount</TableHead>
                                                <TableHead className="w-[200px] text-left hover:bg-muted">actTitle</TableHead>
                                                <TableHead className="w-[100px] text-right hover:bg-muted">actAmount</TableHead>
                                                <TableHead className="w-[100px] text-right hover:bg-muted">actDate</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {budgetsLocal.flatMap((budget) => {
                                                const actuals = budget.actuals || [];
                                                const hasActuals = actuals.length > 0;

                                                if (!hasActuals) {
                                                    return (
                                                        <SortableBudgetRow
                                                            key={budget.id}
                                                            budget={budget}
                                                            cluster={cluster}
                                                            isSelected={selectedBudgets.has(budget.id)}
                                                            onSelect={handleBudgetSelect}
                                                            onCheckboxChange={handleCheckboxChange}
                                                            actual={undefined}
                                                            actualIndex={-1}
                                                            actualsLength={0}
                                                            onEditActual={onEditActual}
                                                            users={users}
                                                        />
                                                    );
                                                }

                                                return actuals.map((actual, index) => (
                                                    <SortableBudgetRow
                                                        key={index === 0 ? budget.id : actual.id}
                                                        budget={budget}
                                                        cluster={cluster}
                                                        isSelected={selectedBudgets.has(budget.id)}
                                                        onSelect={handleBudgetSelect}
                                                        onCheckboxChange={handleCheckboxChange}
                                                        actual={actual}
                                                        actualIndex={index}
                                                        actualsLength={actuals.length}
                                                        onEditActual={onEditActual}
                                                        users={users}
                                                    />
                                                ));
                                            })}
                                        </TableBody>
                                    </Table>
                                </SortableContext>
                            </DndContext>
                        </div>
                    )}
                </CardContent>
            )}
        </Card>
    );
};
