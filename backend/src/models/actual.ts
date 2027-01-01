import mongoose, { Document, Schema, Types } from "mongoose";

export interface ActualDoc extends Document {
    title: string;
    note?: string;
    tags: string[];
    active: boolean;
    type: 'income' | 'expense';
    amount: number;
    project: Types.ObjectId;
    cluster: Types.ObjectId | null;
    budget: Types.ObjectId;
    transaction: Types.ObjectId | null;
    exDate: Date;
    assignedTo: Types.ObjectId | null;
    updatedAt: Date;
    updatedBy: Types.ObjectId;
    createdAt: Date;
    done?: boolean;
}

const actualSchema = new Schema<ActualDoc>({
    title: {
        type: String,
        required: true,
        trim: true
    },
    tags: {
        type: [String],
        default: []
    },
    note: {
        type: String,
        default: "",
        trim: true
    },
    done: {
        type: Boolean,
        default: false
    },
    type: {
        type: String,
        enum: ['income', 'expense'],
        required: true
    },
    amount: {
        type: Number,
        required: true,
        default: 0
    },
    project: {
        type: Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    cluster: {
        type: Schema.Types.ObjectId,
        ref: 'Cluster',
        default: null
    },
    budget: {
        type: Schema.Types.ObjectId,
        ref: 'Budget',
        required: true
    },
    transaction: {
        type: Schema.Types.ObjectId,
        ref: 'Transaction',
        default: null
    },
    assignedTo: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        default: null,
        required: false
    },
    exDate: {
        type: Date,
        required: true
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export const Actual = mongoose.model<ActualDoc>("Actual", actualSchema);
