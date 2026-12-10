import mongoose from "mongoose";
import { User } from "../../../models/user.js";

export async function deleteUserById(id: string) {
    if (!mongoose.isValidObjectId(id)) return null;
    return User.findByIdAndDelete(id).select("-password");
}
