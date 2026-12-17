import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getTypeCircle } from "@/utils/formatters";
import { GripVertical, Trash2Icon } from "lucide-react";
import { type Cluster } from "@/services/cluster";

interface ClusterBudgetCardProps {
    cluster: Cluster;
    onDelete: (clusterId: string) => void;
    onEdit?: (cluster: Cluster) => void;
    dragHandleProps?: React.ButtonHTMLAttributes<HTMLButtonElement> | null;
}

// cluster card
export const ClusterBudgetCard = ({ cluster, onDelete, onEdit, dragHandleProps }: ClusterBudgetCardProps) => {
    return (
        <Card className="mb-1 border border-border hover:border-primary transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 py-2">
                <div className="flex items-center gap-1 text-xs font-medium">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-foreground"
                        {...(dragHandleProps || {})}
                    >
                        <GripVertical className="h-4 w-4" />
                    </Button>
                    {getTypeCircle(cluster.type)}
                    <span className="mx-1 text-muted-foreground">|</span>
                    <CardTitle
                        className="cursor-pointer hover:text-primary transition-colors"
                        onClick={(e) => {
                            e.stopPropagation()
                            onEdit?.(cluster)
                        }}
                    >
                        {cluster.title}
                    </CardTitle>
                </div>
                <Button variant="ghost" size="icon" onClick={() => onDelete(cluster._id)} className="h-6 w-6">
                    <Trash2Icon className="h-4 w-4" />
                </Button>
            </CardHeader>
            <CardContent className="py-2">
                <div className="text-center text-xs text-muted-foreground">
                    No budget items yet
                </div>
            </CardContent>
        </Card>
    );
};
