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
    PlusIcon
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
import { type Cluster } from "@/services/cluster";
import { useState } from "react";

export interface BudgetRow {
    id: string;
    title: string;
    tags: string[];
    type: 'income' | 'expense';
    done: boolean;
    amount: number;
    selected?: boolean;
}

interface ClusterBudgetCardProps {
    cluster: Cluster;
    budgets: BudgetRow[];
    onDelete: (clusterId: string) => void;
    onEdit?: (cluster: Cluster) => void;
    onAddBudget?: (clusterId: string, cluster: Cluster) => void;
    dragHandleProps?: React.ButtonHTMLAttributes<HTMLButtonElement> | null;
}

// cluster card with budgets table
export const ClusterBudgetCard = ({ cluster, budgets, onDelete, onEdit, onAddBudget, dragHandleProps }: ClusterBudgetCardProps) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const [selectedBudgets, setSelectedBudgets] = useState<Set<string>>(new Set());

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

    const allSelected = budgets.length > 0 && selectedBudgets.size === budgets.length;
    const someSelected = selectedBudgets.size > 0 && selectedBudgets.size < budgets.length;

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
                                                <div className="font-medium truncate" title={budget.title}>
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
