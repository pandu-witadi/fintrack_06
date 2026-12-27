import mongoose from "mongoose";
import { User } from "../../../models/user.js";

/** Deletes a user by ID and returns the deleted document excluding password. Returns null for invalid ID or non-existent user. */
export async function deleteUserById(id: string) {
    if (!mongoose.isValidObjectId(id)) return null;
    return User.findByIdAndDelete(id).select("-password");
}