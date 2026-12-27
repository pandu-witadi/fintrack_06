import mongoose from "mongoose";
import { User } from "../../../models/user.js";
import type { CreateUserInput } from "./create.js";
import { hashPassword } from "./hash-password.js";

export type UpdateUserInput = Partial<CreateUserInput>;

/** Updates a user by ID with partial data. Optionally hashes new password if provided. Returns updated user excluding password or null for invalid ID. */
export async function updateUserById(id: string, input: UpdateUserInput) {
    if (!mongoose.isValidObjectId(id)) return null;
    const { password, ...rest } = input;
    return User.findByIdAndUpdate(
        id,
        {
            ...rest,
            ...(password ? { password: await hashPassword(password) } : {}),
        },
        { new: true, runValidators: true },
    ).select("-password");
}