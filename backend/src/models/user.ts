import mongoose, { Document, Schema } from "mongoose";

export interface UserDoc extends Document {
    email: string;
    password?: string;
    username: string;
    fullname?: string;
    role: "user" | "admin" | "finance" | "vendor" | "guest" | "government";
    type: "individual" | "corporate" | "government" | "other";
    bankInfo?: Array<{
        bank: string;
        accountNo: string;
        name: string;
    }>;
    deposit?: {
        total?: number;
        detail?: Array<{
            sign?: "+" | "-",
            amount?: number;
            note?: string;
            date?: Date;
        }>;
    };
    createdAt: Date;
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
    role: {
        type: String,
        enum: ["user", "admin", "finance", "vendor", "guest", "government"],
        default: "user",
    },
    type: {
        type: String,
        enum: ["individual", "corporate", "government", "other"],
        default: "individual",
    },
    createdAt: {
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

userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ role: 1 });
userSchema.index({ createdAt: -1 });

export const User = mongoose.model<UserDoc>("User", userSchema);
