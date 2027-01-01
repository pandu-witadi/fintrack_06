import mongoose, { Document, Schema, Types } from "mongoose";

export interface UserDoc extends Document {
    email: string;
    password?: string;
    username: string;
    fullname?: string;
    sender?: string;
    role: "user" | "admin" | "finance" | "vendor" | "guest" | "govt";
    type: "indv" | "corp" | "govt" | "other";
    bankInfo?: Array<{
        _id?: Types.ObjectId | string;
        bank: string;
        accountNo: string;
        name: string;
    }>;
    deposit?: {
        total?: number;
        detail?: Array<{
            _id?: Types.ObjectId | string;
            sign?: "+" | "-",
            amount?: number;
            note?: string;
            date?: Date;
        }>;
    };
    createdAt: Date;
    lastAccess: Date;
}


const bankEntry = {
    _id: { type: Schema.Types.ObjectId, auto: true },
    bank: {
        type: String,
        trim: true,
        default: ""
    },
    accountNo: {
        type: String,
        trim: true,
        default: ""
    },
    name: {
        type: String,
        trim: true,
        default: ""
    }
}


const depositEntry = {
    sign: {
        type: String,
        enum: ["+", "-"],
        default: "+"
    },
    amount: {
        type: Number,
        default: 0
    },
    note: {
        type: String,
        default: ""
    },
    date: {
        type: Date,
        default: Date.now
    }
}

const userSchema = new Schema<UserDoc>({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        select: false,
    },
    username: {
        type: String,
        required: true,
        trim: true
    },
    fullname: {
        type: String,
        default: "",
        trim: true
    },
    sender: {
        type: String,
        default: ""
    },
    role: {
        type: String,
        enum: ["user", "admin", "finance", "vendor", "guest", "govt"],
        default: "user",
    },
    type: {
        type: String,
        enum: ["indv", "corp", "govt", "other"],
        default: "indv",
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    lastAccess: {
        type: Date,
        default: Date.now,
    },

    bankInfo: [ bankEntry ],
    deposit: {
        total : {
            type: Number,
            default: 0
        },
        detail: [ depositEntry ]
    }
});

userSchema.index({ username: 1 });
userSchema.index({ role: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ lastAccess: -1 });

export const User = mongoose.model<UserDoc>("User", userSchema);
