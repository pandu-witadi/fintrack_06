import mongoose from "mongoose";
import { User } from "../../../models/user.js";

export async function getUserById(id: string) {
    if (!mongoose.isValidObjectId(id)) return null;
    return User.findById(id).select("-password").lean();
}
