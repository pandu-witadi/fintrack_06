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

export async function createUser(input: CreateUserInput) {
    const { password, ...rest } = input;
    const user = new User({
        ...rest,
        ...(password ? { password: await hashPassword(password) } : {}),
    });
    await user.save();
    return user;
}
