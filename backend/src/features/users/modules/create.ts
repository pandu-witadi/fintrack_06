import { User, type UserDoc } from "../../../models/user.js";
import { hashPassword } from "./hash-password.js";

export interface CreateUserInput {
    email: string;
    password?: string;
    username?: string;
    fullname?: string;
    role?: UserDoc["role"];
    type?: UserDoc["type"];
    bankInfo?: NonNullable<UserDoc["bankInfo"]>;
    deposit?: UserDoc["deposit"];
}

/** Creates a new user document with optional password hashing and deposit/bank info. Hashes password if provided, then saves user to database. */
export async function createUser(input: CreateUserInput) {
    const { password, ...rest } = input;
    const user = new User({
        ...rest,
        ...(password ? { password: await hashPassword(password) } : {}),
    });
    await user.save();
    return user;
}