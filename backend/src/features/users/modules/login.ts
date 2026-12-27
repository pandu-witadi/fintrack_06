import jwt from "jsonwebtoken";

import { config } from "../../../config.js";
import { User } from "../../../models/user.js";
import { comparePassword } from "./hash-password.js";

export interface LoginInput {
    email: string;
    password: string;
}

export interface LoginOutput {
    token: string;
    user: {
        _id: string;
        username: string;
        role: string;
        lastAccess: string;
    };
}

/** Authenticates user credentials and returns a JWT token. Validates email/password against database, updates lastAccess, and returns user object without password. Returns null for invalid credentials. */
export async function loginUser(input: LoginInput): Promise<LoginOutput | null> {
    const user = await User.findOne({ email: input.email.trim().toLowerCase() })
        .select("+password username role _id");
    if (!user || !user.password) {
        return null;
    }
    if (!(await comparePassword(input.password, user.password))) {
        return null;
    }
    user.lastAccess = new Date();
    await user.save();
    const token = jwt.sign(
        { id: (user._id as string), email: user.email },
        config.JWT_SECRET,
        { expiresIn: "3d" },
    );
    return {
        token,
        user: {
            _id: (user._id as string).toString(),
            username: user.username,
            role: user.role,
            lastAccess: user.lastAccess.toISOString(),
        },
    };
}