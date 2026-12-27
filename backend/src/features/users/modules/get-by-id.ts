import mongoose from "mongoose";
import { User } from "../../../models/user.js";

/** Retrieves a user by ID excluding the password field. Returns null for invalid ID or non-existent user. */
export async function getUserById(id: string) {
    if (!mongoose.isValidObjectId(id)) return null;
    return User.findById(id).select("-password").lean();
}