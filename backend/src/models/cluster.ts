import mongoose, { Document, Schema, Types } from "mongoose";

export interface ClusterDoc extends Document {
    title: string;
    tags: string[];
    type: 'income' | 'expense';
    project: Types.ObjectId;
    arrBudget: Types.ObjectId[];
    updatedBy: Types.ObjectId;
    createdAt: Date;
}

const clusterSchema = new Schema<ClusterDoc>({
    title: {
        type: String,
        required: true,
        trim: true
    },
    tags: {
        type: [String],
        default: []
    },
    type: {
        type: String,
        enum: ['income', 'expense'],
        required: true
    },
    project: {
        type: Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    arrBudget: {
        type: [Schema.Types.ObjectId],
        default: []
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export const Cluster = mongoose.model<ClusterDoc>("Cluster", clusterSchema);
