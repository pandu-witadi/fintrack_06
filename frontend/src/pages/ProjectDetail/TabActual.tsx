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

import { Table, TableBody, TableCell, TableRow, TableHead, TableHeader } from "@/components/ui/table";
import { formatNumber, formatDate } from "@/utils/formatters";
import { TypeBadge } from "@/components/TypeBadge";
import { DoneBadge } from "@/components/DoneBadge";
import { actualService, type ActualItem } from "@/services/actual";
import { EditActualForm } from "./EditActualForm";
import { userService, type User } from "@/services/user";
import { projectService, type Project } from "@/services/project";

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

    // Project data for arrActual ordering - suppress unused variable warning
    const _projectRef = useState<Project | null>(null);
    const project = _projectRef[0];
    void project;
    const setProject = _projectRef[1];

    // Save position state
    const [isSaveDisabled, setIsSaveDisabled] = useState(true);

    // Filter state
    const [searchNameTerm, setSearchNameTerm] = useState("");
    const [searchTagTerm, setSearchTagTerm] = useState("");
    const [searchAssignedToTerm, setSearchAssignedToTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState<string>("");

    // Users for assignedTo display
    const [users, setUsers] = useState<User[]>([]);
    const [usersLoaded, setUsersLoaded] = useState(false);

    // Load actual data: Fetches actual items, project data, and users. Sets loading state on error.
    const loadData = async () => {
        try {
            const [actualsWithInfo, projectData] = await Promise.all([
                actualService.fetchActualsWithBudget(projectId),
                projectService.fetchProjectById(projectId)
            ]);
            setProject(projectData);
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
            setProject(null);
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

    // Apply filters: Filters actuals by name, tags, assignedTo, type. Does NOT sort - uses project.arrActual order.
    const filteredActuals = actuals
        .filter((a) => {
            // Search by name
            if (searchNameTerm && !a.title.toLowerCase().includes(searchNameTerm.toLowerCase())) {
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
                        {selectedActualIds.size > 0 && (
                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <button className="inline-flex items-center justify-center rounded-lg border border-input bg-background px-3 py-1.5 text-sm font-medium hover:bg-accent hover:text-accent-foreground h-8">
                                            {selectedActualIds.size} selected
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
                                placeholder="Name"
                                value={searchNameTerm}
                                onChange={(e) => setSearchNameTerm(e.target.value)}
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
                                        <TableHead className="w-[25%] bg-cyan-50 hover:bg-muted">Name</TableHead>
                                        <TableHead className="w-[15%] bg-cyan-50 hover:bg-muted">Tags</TableHead>
                                        <TableHead className="w-[15%] text-center bg-cyan-50 hover:bg-muted">Stat</TableHead>
                                        <TableHead className="w-[10%] text-right bg-cyan-50 hover:bg-muted">Amount</TableHead>
                                        <TableHead className="w-[12%] text-right bg-cyan-50 hover:bg-muted">exDate</TableHead>
                                        <TableHead className="w-[10%] bg-cyan-50 hover:bg-muted">AsgTo</TableHead>
                                        <TableHead className="w-[15%] border-l-2 border-border bg-cyan-50 hover:bg-muted">Transaction</TableHead>
                                        <TableHead className="w-[10%] text-right bg-cyan-50 hover:bg-muted">Type</TableHead>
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
                                                <TableCell className="w-[25%] py-3 hover:bg-muted">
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
                                                    <span className="text-sm">{formatDate(actual.exDate)}</span>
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
                                                        <Link
                                                            to={`/transactions/${actual.transaction}`}
                                                            className="text-primary hover:underline"
                                                        >
                                                            View
                                                        </Link>
                                                    ) : (
                                                        <span className="text-muted-foreground">—</span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right py-3 hover:bg-muted">
                                                    {actual.type ? (
                                                        <span className={`text-xs font-medium ${
                                                            actual.type === "income" ? "text-green-600" : "text-red-600"
                                                        }`}>
                                                            {actual.type}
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
        </div>
    );
}

export default TabActual;
