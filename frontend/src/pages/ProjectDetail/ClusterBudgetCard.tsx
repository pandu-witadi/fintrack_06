import {
    Card,
    CardContent,
    CardHeader,
    CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getTypeCircle, formatNumber } from "@/utils/formatters";
import {
    GripVertical,
    Trash2Icon,
    ChevronDown,
    ChevronUp,
    PlusIcon,
    MoreHorizontal
} from "lucide-react";
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell
} from "@/components/ui/table";
import { TypeBadge } from "@/components/TypeBadge";
import { DoneBadge } from "@/components/DoneBadge";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { type Cluster } from "@/services/cluster";
import { useState } from "react";
import { successToast, errorToast, confirmToast } from "@/lib/toast";
import { clusterService } from "@/services/cluster";

export interface BudgetRow {
    id: string;
    title: string;
    tags: string[];
    type: 'income' | 'expense';
    done: boolean;
    amount: number;
    arrActual: string[];
}

interface ClusterBudgetCardProps {
    cluster: Cluster;
    budgets: BudgetRow[];
    onDelete: (clusterId: string) => void;
    onEdit?: (cluster: Cluster) => void;
    onAddBudget?: (clusterId: string, cluster: Cluster) => void;
    onEditBudget?: (budget: BudgetRow) => void;
    onBudgetsChange?: (updatedBudgets: BudgetRow[]) => void;
    dragHandleProps?: React.ButtonHTMLAttributes<HTMLButtonElement> | null;
}

// cluster card with budgets table
export const ClusterBudgetCard = ({ cluster, budgets, onDelete, onEdit, onAddBudget, onEditBudget, onBudgetsChange, dragHandleProps }: ClusterBudgetCardProps) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const [selectedBudgets, setSelectedBudgets] = useState<Set<string>>(new Set());
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const toggleExpanded = () => {
        setIsExpanded(!isExpanded);
    };

    const isDraggable = !isExpanded;

    const handleCheckboxChange = (budgetId: string, checked: boolean) => {
        const newSelected = new Set(selectedBudgets);
        if (checked) {
            newSelected.add(budgetId);
        } else {
            newSelected.delete(budgetId);
        }
        setSelectedBudgets(newSelected);
    };

    const handleHeaderCheckboxChange = (checked: boolean) => {
        if (checked) {
            setSelectedBudgets(new Set(budgets.map(b => b.id)));
        } else {
            setSelectedBudgets(new Set());
        }
    };

    const handleDeleteSelected = async () => {
        const selectedIds = Array.from(selectedBudgets);
        if (selectedIds.length === 0) return;

        // Filter budgets with arrActual (actuals present, cannot delete)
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
    };

    const allSelected = budgets.length > 0 && selectedBudgets.size === budgets.length;

    const canShowMenu = selectedBudgets.size > 0;

    return (
        <Card className="mb-1 border border-border hover:border-primary transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 py-2">
                <div className="flex items-center gap-1 text-xs font-medium">
                    <Button
                        variant="ghost"
                        size="icon"
                        className={`text-muted-foreground hover:text-foreground ${isDraggable ? 'cursor-grab active:cursor-grabbing' : 'cursor-not-allowed opacity-50'}`}
                        {...(dragHandleProps || {})}
                        disabled={!isDraggable}
                    >
                        <GripVertical className="h-4 w-4" />
                    </Button>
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

                {/* n budget @selected */}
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
                        <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={handleDeleteSelected}
                            >
                                <Trash2Icon className="h-4 w-4 mr-2" />
                                Delete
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
                            <Table>
                                <TableHeader className="bg-emerald-50">
                                    <TableRow>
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
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {budgets.map((budget) => (
                                        <TableRow key={budget.id}>
                                            <TableCell>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedBudgets.has(budget.id)}
                                                    onChange={(e) => handleCheckboxChange(budget.id, e.target.checked)}
                                                    className="rounded border-gray-300 text-primary focus:ring-primary"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <div
                                                    className="font-medium truncate cursor-pointer hover:text-primary transition-colors"
                                                    title={budget.title}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onEditBudget?.(budget);
                                                    }}
                                                >
                                                    {budget.title}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col gap-0.5">
                                                    {budget.tags.map((tag, idx) => (
                                                        <span key={idx} className="text-muted-foreground truncate text-xs" title={tag}>
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex gap-1">
                                                    <TypeBadge type={budget.type} />
                                                    <DoneBadge done={budget.done} />
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right font-medium">
                                                {formatNumber(budget.amount)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            )}
        </Card>
    );
};
