import mongoose from "mongoose";
import { Actual } from "../../../models/actual.js";

export async function listAllActuals() {
    const actuals = await Actual.find({})
        .sort({ createdAt: -1 })
        .lean();

    return actuals;
}