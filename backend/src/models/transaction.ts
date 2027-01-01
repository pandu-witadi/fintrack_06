import mongoose, { Document, Schema } from "mongoose";

export interface TransactionDoc extends Document {
    title: string;
    tags: string[];
    active: boolean;
    note: string;
    type: 'income' | 'expense';
    amount: number;
    amountPaid: number;
    project: Schema.Types.ObjectId;
    cluster: Schema.Types.ObjectId | null;
    arrActual: Schema.Types.ObjectId[];
    exDate: Date;
    sender: Schema.Types.ObjectId | null;
    assignedTo: Schema.Types.ObjectId | null;
    bankEntryId: Schema.Types.ObjectId | null;
    position: number;
    updatedAt: Date;
    updatedBy: Schema.Types.ObjectId;
    createdAt: Date;
    done?: boolean;
}

const transactionSchema = new Schema<TransactionDoc>({
    title: {
        type: String,
        required: true,
        trim: true
    },
    tags: {
        type: [String],
        default: []
    },
    active: {
        type: Boolean,
        default: true
    },
    note: {
        type: String,
        default: "",
        trim: true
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
    amountPaid: {
        type: Number,
        required: true,
        default: 0
    },
    project: {
        type: Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    arrActual: {
        type: [{ type: Schema.Types.ObjectId, ref: 'Actual' }],
        default: []
    },
    cluster: {
        type: Schema.Types.ObjectId,
        ref: 'Cluster',
        default: null,
        required: false
    },
    exDate: {
        type: Date,
        required: true
    },
    sender: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        default: null,
        required: false
    },
    assignedTo: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        default: null,
        required: false
    },
    bankEntryId: {
        type: Schema.Types.ObjectId,
        ref: 'BankEntry',
        default: null,
        required: false
    },
    position: {
        type: Number,
        default: 0
    },
    done: {
        type: Boolean,
        default: false
    },
    updatedAt: {
        type: Date,
        default: Date.now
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

export const Transaction = mongoose.model<TransactionDoc>("Transaction", transactionSchema);
