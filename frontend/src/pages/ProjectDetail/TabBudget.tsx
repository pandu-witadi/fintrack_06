import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Save, GripVertical, Trash2Icon } from "lucide-react";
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
} from "@dnd-kit/sortable";
import type { DragEndEvent, DragStartEvent, DragOverEvent } from "@dnd-kit/core";
import { clusterService, type Cluster } from "@/services/cluster";
import { ClusterBudgetCard } from "./ClusterBudgetCard";
import { useAuth } from "@/contexts/AuthProvider";
import { AddClusterModal } from "./AddClusterModal";
import { successToast, errorToast, confirmToast } from "@/lib/toast";

interface TabBudgetProps {
    projectId: string;
}

export const TabBudget = ({ projectId }: TabBudgetProps) => {
    const { user } = useAuth();
    const [clusters, setClusters] = useState<Cluster[]>([]);
    const [project, setProject] = useState<{ _id: string; code: string; title: string; arrCluster: string[] } | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [isSaveDisabled, setIsSaveDisabled] = useState(true);
    const [isAddClusterModalOpen, setIsAddClusterModalOpen] = useState(false);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    useEffect(() => {
        fetchClusters();
    }, [projectId]);

    const fetchClusters = async () => {
        try {
            const data = await clusterService.fetchBudgetData(projectId);
            setProject(data.project);
            setClusters(data.clusters);
            setIsSaveDisabled(false);
        } catch (error) {
            console.error("Failed to fetch clusters:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragOver = (event: DragOverEvent) => {
        // No-op, dnd-kit handles the visual dragging
    };

    const handleDragEnd = (event: DragEndEvent) => {
        setActiveId(null);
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

    const handleAddCluster = () => {
        setIsAddClusterModalOpen(true);
    };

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

    const handleSaveOrder = async () => {
        try {
            const clusterIds = clusters.map((c) => c._id);
            await clusterService.reorderClusters(projectId, clusterIds);
            successToast("Order saved", "Cluster positions have been updated");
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
                <h2 className="text-lg font-semibold">Budget items by cluster</h2>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={() => setIsAddClusterModalOpen(true)}>
                        <Plus className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="default"
                        size="sm"
                        disabled={isSaveDisabled}
                        onClick={handleSaveOrder}
                    >
                        <Save className="h-4 w-4" />
                    </Button>
                </div>
            </div>
            <DndContext
                sensors={sensors}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={clusters.map((c) => c._id)}
                    strategy={verticalListSortingStrategy}
                >
                    <div className="space-y-4">
                        {clusters.map((cluster) => (
                            <ClusterBudgetCard key={cluster._id} cluster={cluster} onDelete={handleDeleteCluster} />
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
        </div>
    );
};
