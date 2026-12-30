import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Save } from "lucide-react";
import {
    DndContext,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from "@dnd-kit/core";
import {
    SortableContext,
    arrayMove,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { DragEndEvent } from "@dnd-kit/core";
import { clusterService, type Cluster, type BudgetRow } from "@/services/cluster";
import { ClusterBudgetCard } from "./ClusterBudgetCard";
import { useAuth } from "@/contexts/AuthProvider";
import { AddClusterModal } from "./AddClusterModal";
import { AddBudgetForm } from "./AddBudgetForm";
import { EditClusterModal } from "./EditClusterModal";
import { EditActualForm } from "./EditActualForm";
import { EditBudgetForm } from "./EditBudgetForm";
import { successToast, errorToast, confirmToast } from "@/lib/toast";

interface SortableClusterItemProps {
    id: string;
    cluster: Cluster;
    onDelete: (clusterId: string) => void;
    onEdit: (cluster: Cluster) => void;
    onAddBudget: (clusterId: string, cluster: Cluster) => void;
    onEditBudget: (budget: BudgetRow) => void;
    onBudgetsChange?: (updatedBudgets: BudgetRow[]) => void;
    onEditActual?: (actual: { id: string; title: string; amount: number; exDate: string; budget: string; cluster: string; project: string; assignedTo?: string | null }) => void;
    onRegisterActual?: (budget: { id: string; title: string; note?: string; tags: string[]; done: boolean; type: "income" | "expense"; amount: number; exDate: string; budget: string; project: string; assignedTo?: string | null }) => void;
    projectId: string;
}

// SortableClusterItem: Renders a single cluster card wrapped with DnD sortable functionality.
const SortableClusterItem = ({ id, cluster, onDelete, onEdit, onAddBudget, onEditBudget, onBudgetsChange, onEditActual, onRegisterActual, projectId }: SortableClusterItemProps) => {
    const {
        setNodeRef,
        attributes,
        listeners,
        transform,
        transition,
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div ref={setNodeRef} style={style}>
            <ClusterBudgetCard
                cluster={cluster}
                budgets={cluster.budgets || []}
                onDelete={onDelete}
                onEdit={onEdit}
                onAddBudget={onAddBudget}
                onEditBudget={onEditBudget}
                onBudgetsChange={onBudgetsChange}
                onEditActual={onEditActual}
                onRegisterActual={(budget) => {
                            const budgetData = {
                                id: budget.id,
                                title: budget.title,
                                note: budget.note,
                                tags: budget.tags,
                                done: budget.done,
                                type: budget.type,
                                amount: budget.amount,
                                exDate: new Date().toISOString().split("T")[0],
                                budget: budget.budget,
                                project: budget.project,
                            };
                            onRegisterActual?.(budgetData);
                        }}
                projectId={projectId}
                setNodeRef={setNodeRef}
                dragAttributes={{ attributes, listeners: listeners as Record<string, any> }}
            />
        </div>
    );
};

interface TabBudgetProps {
    projectId: string;
}

// TabBudget component: Manages budget clusters with drag-and-drop reordering, CRUD operations for clusters and budgets.
export const TabBudget = ({ projectId }: TabBudgetProps) => {
    const { user } = useAuth();
    const [clusters, setClusters] = useState<Cluster[]>([]);
    const [project, setProject] = useState<{ _id: string; code: string; title: string; arrCluster: string[] } | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSaveDisabled, setIsSaveDisabled] = useState(true);
    const [changedBudgets, setChangedBudgets] = useState<Map<string, BudgetRow[]>>(new Map());
    const [isAddClusterModalOpen, setIsAddClusterModalOpen] = useState(false);
    const [isAddBudgetFormOpen, setIsAddBudgetFormOpen] = useState(false);
    const [selectedClusterId, setSelectedClusterId] = useState<string | null>(null);
    const [clusterData, setClusterData] = useState<Cluster | null>(null);
    const [isEditClusterModalOpen, setIsEditClusterModalOpen] = useState(false);
    const [editingCluster, setEditingCluster] = useState<Cluster | null>(null);
    const [isEditBudgetFormOpen, setIsEditBudgetFormOpen] = useState(false);
    const [editingBudget, setEditingBudget] = useState<BudgetRow | null>(null);
    const [isEditActualFormOpen, setIsEditActualFormOpen] = useState(false);
    const [editingActual, setEditingActual] = useState<{ _id?: string; title: string; note?: string; tags: string[]; done: boolean; type: "income" | "expense"; amount: number; exDate: string; budget?: string; cluster?: string; project?: string; assignedTo?: string | null } | null>(null);
    const [isRegisterActualFormOpen, setIsRegisterActualFormOpen] = useState(false);
    const [registeringBudget, setRegisteringBudget] = useState<any | null>(null);
    void user;

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    useEffect(() => {
        fetchClusters();
    }, [projectId]);

    // Fetch clusters and project data: Loads budget data from API, handles errors, updates loading state.
    const fetchClusters = async () => {
        try {
            const data = await clusterService.fetchBudgetData(projectId);
            setProject(data.project);
            setClusters(data.clusters);
            setIsSaveDisabled(false);
        } catch (error) {
        } finally {
            setLoading(false);
        }
    };

    // Handle cluster reordering on drag end: Updates cluster order in state and marks changes as unsaved.
    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (!over) return;

        if (active.id !== over.id) {
            const oldIndex = clusters.findIndex((c) => c._id === active.id);
            const newIndex = clusters.findIndex((c) => c._id === over.id);
            const newClusters = arrayMove(clusters, oldIndex, newIndex);
            setClusters(newClusters);
            setIsSaveDisabled(false);
        }
    };

    

    // Handle add budget: Opens the add budget form with the specified cluster context.
    const handleAddBudget = (clusterId: string, cluster: Cluster) => {
        setSelectedClusterId(clusterId);
        setClusterData(cluster);
        // Pass projectId explicitly to AddBudgetForm
        setIsAddBudgetFormOpen(true);
    };

    // Handle edit cluster: Opens edit modal with the specified cluster data.
    const handleEditCluster = (cluster: Cluster) => {
        setEditingCluster(cluster);
        setIsEditClusterModalOpen(true);
    };

    // Handle edit budget: Opens edit form with the specified budget data.
    const handleEditBudget = (budget: BudgetRow) => {
        setEditingBudget(budget);
        setIsEditBudgetFormOpen(true);
    };

    // Handle edit actual: Converts and opens edit form for an actual item linked to a budget.
    const handleEditActual = (actual: { id: string; title: string; amount: number; exDate: string; budget: string; cluster: string; project: string; assignedTo?: string | null }) => {
        const actualData: {
            _id?: string;
            title: string;
            note?: string;
            tags: string[];
            done: boolean;
            type: "income" | "expense";
            amount: number;
            exDate: string;
            budget?: string;
            cluster?: string;
            project?: string;
            assignedTo?: string | null;
        } = {
            _id: actual.id,
            title: actual.title,
            note: "",
            tags: [],
            done: false,
            type: "expense" as "income" | "expense",
            amount: actual.amount,
            exDate: actual.exDate,
            budget: actual.budget,
            cluster: actual.cluster,
            project: actual.project,
            assignedTo: actual.assignedTo || null
        };
        setEditingActual(actualData);
        setIsEditActualFormOpen(true);
    };

    // Handle register actual: Opens register form with budget data as initial values.
    const handleRegisterActual = (budget: { title: string; note?: string; tags: string[]; done: boolean; type: "income" | "expense"; amount: number; exDate: string; budget: string; project: string; assignedTo?: string | null }) => {
        const budgetData = {
            title: budget.title,
            note: budget.note,
            tags: budget.tags,
            done: budget.done,
            type: budget.type,
            amount: budget.amount,
            exDate: new Date().toISOString().split("T")[0],
            budget: budget.budget,
            project: budget.project,
        };
        setRegisteringBudget(budgetData as any);
        setIsRegisterActualFormOpen(true);
    };

    // Edit success handlers: Close modals and reload cluster data after successful operations.
    const handleEditSuccess = () => {
        setIsEditClusterModalOpen(false);
        setEditingCluster(null);
        fetchClusters();
    };

    // Edit budget success handler: Closes edit budget modal, clears editing state, and reloads data.
    const handleEditBudgetSuccess = () => {
        setIsEditBudgetFormOpen(false);
        setEditingBudget(null);
        fetchClusters();
    };

    // Edit actual success handler: Closes edit actual modal, clears editing state, and reloads data.
    const handleEditActualSuccess = () => {
        setIsEditActualFormOpen(false);
        setEditingActual(null);
        fetchClusters();
    };

    // Register actual success handler: Closes register actual modal, clears state, and reloads data.
    const handleRegisterActualSuccess = () => {
        setIsRegisterActualFormOpen(false);
        setRegisteringBudget(null);
        fetchClusters();
    };

    // Add budget success handler: Closes add budget form, clears selection state, and reloads data.
    const handleAddBudgetSuccess = () => {
        setIsAddBudgetFormOpen(false);
        setSelectedClusterId(null);
        setClusterData(null);
        fetchClusters();
    };

    // Delete cluster: Validates cluster has no budgets, confirms deletion, removes from project and reloads data.
    const handleDeleteCluster = async (clusterId: string) => {
        const cluster = clusters.find(c => c._id === clusterId);
        if (!cluster) return;

        if (cluster.arrBudget.length > 0) {
            errorToast("Cannot delete cluster", "Cluster has budget items. Please delete them first.");
            return;
        }

        const confirmed = await confirmToast(
            "Delete cluster?",
            `Are you sure you want to delete "${cluster.title}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            await clusterService.deleteCluster(clusterId);

            if (project) {
                const updatedArrCluster = project.arrCluster.filter(id => id !== clusterId);
                await clusterService.updateProject(project._id, { arrCluster: updatedArrCluster });
                setProject({ ...project, arrCluster: updatedArrCluster });
            }

            successToast("Cluster deleted", "The cluster has been removed");
            fetchClusters();
        } catch (error) {
            errorToast("Failed to delete cluster", "Please try again");
        }
    };

    // Save order: Updates cluster and budget orders on the server, clears change tracking, and marks save as disabled.
    const handleSaveOrder = async () => {
        try {
            const clusterIds = clusters.map((c) => c._id);
            await clusterService.reorderClusters(projectId, clusterIds);

            // Save budget orders for any clusters with changed budget order
            for (const [clusterId, budgets] of changedBudgets.entries()) {
                const budgetIds = budgets.map(b => b.id);
                try {
                    await clusterService.updateCluster(clusterId, { arrBudget: budgetIds });
                } catch (err) {
                }
            }

            setChangedBudgets(new Map());
            await fetchClusters();
            successToast("Order saved", "Cluster positions and budget orders have been updated");
            setIsSaveDisabled(true);
        } catch (error) {
            errorToast("Failed to save order", "Please try again");
        }
    };

    if (loading) {
        return (
            <div className="text-center py-8">Loading clusters...</div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <Button
                    variant="default"
                    size="sm"
                    disabled={isSaveDisabled}
                    onClick={handleSaveOrder}
                >
                    <Save className="h-4 w-4" />
                </Button>
                <Button variant="ghost" onClick={() => setIsAddClusterModalOpen(true)}>
                    <Plus className="h-4 w-4" />cluster
                </Button>
            </div>
            <DndContext
                sensors={sensors}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={clusters.map((c) => c._id)}
                    strategy={verticalListSortingStrategy}
                >
                    <div className="space-y-4">
                        {clusters.map((cluster) => (
                            <SortableClusterItem key={cluster._id} id={cluster._id} cluster={cluster} onDelete={handleDeleteCluster} onEdit={handleEditCluster} onAddBudget={(clusterId, c) => handleAddBudget(clusterId, c)} onEditBudget={handleEditBudget} onBudgetsChange={(updatedBudgets) => {
                                    setClusters(clusters.map(c => c._id === cluster._id ? { ...c, budgets: updatedBudgets } : c));
                                    setChangedBudgets(prev => new Map(prev).set(cluster._id, updatedBudgets));
                                    setIsSaveDisabled(false);
                                }}
                                onEditActual={handleEditActual}
                                onRegisterActual={handleRegisterActual}
                                projectId={projectId}
                            />
                        ))}
                        {clusters.length === 0 && (
                            <div className="text-center py-8 text-muted-foreground">
                                No clusters yet. Click the + button to add one.
                            </div>
                        )}
                    </div>
                </SortableContext>
            </DndContext>
            <AddClusterModal
                isOpen={isAddClusterModalOpen}
                onClose={() => setIsAddClusterModalOpen(false)}
                onSuccess={() => {
                    setIsAddClusterModalOpen(false);
                    fetchClusters();
                }}
                projectId={projectId}
            />
            <EditClusterModal
                isOpen={isEditClusterModalOpen}
                onClose={() => setIsEditClusterModalOpen(false)}
                onSuccess={handleEditSuccess}
                cluster={editingCluster}
            />
            <EditBudgetForm
                isOpen={isEditBudgetFormOpen}
                onClose={() => {
                    setIsEditBudgetFormOpen(false);
                    setEditingBudget(null);
                }}
                onSuccess={handleEditBudgetSuccess}
                budget={editingBudget}
                clusterId={selectedClusterId || ""}
                projectId={projectId}
            />
            <EditActualForm
                isOpen={isEditActualFormOpen}
                onClose={() => {
                    setIsEditActualFormOpen(false);
                    setEditingActual(null);
                }}
                onSuccess={handleEditActualSuccess}
                actual={editingActual}
                modalTitle={editingActual?._id ? "Edit Actual" : "Register Actual"}
            />
            <EditActualForm
                isOpen={isRegisterActualFormOpen}
                onClose={() => {
                    setIsRegisterActualFormOpen(false);
                    setRegisteringBudget(null);
                }}
                onSuccess={handleRegisterActualSuccess}
                actual={registeringBudget}
                modalTitle="Register Actual"
            />
            <AddBudgetForm
                isOpen={isAddBudgetFormOpen}
                onClose={() => {
                    setIsAddBudgetFormOpen(false);
                    setSelectedClusterId(null);
                    setClusterData(null);
                }}
                onSuccess={handleAddBudgetSuccess}
                clusterId={selectedClusterId || ""}
                cluster={clusterData || {}}
                projectId={projectId}
            />
        </div>
    );
};
