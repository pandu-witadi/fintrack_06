import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getTypeCircle } from "@/utils/formatters";
import { Trash2Icon } from "lucide-react";

interface ClusterBudgetCardProps {
    cluster: {
        _id: string;
        title: string;
        type: 'income' | 'expense';
    };
    onDelete: (clusterId: string) => void;
}

// cluster card
export const ClusterBudgetCard = ({ cluster, onDelete }: ClusterBudgetCardProps) => {
    return (
        <Card className="mb-1 border border-border hover:border-primary transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 py-2">
                <div className="flex items-center gap-1 text-xs font-medium">
                    <CardTitle>{cluster.title}</CardTitle>
                    <span className="text-muted-foreground">|</span>
                    {getTypeCircle(cluster.type)}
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
