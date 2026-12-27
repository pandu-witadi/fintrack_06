import mongoose from "mongoose";
import { Actual } from "../../../models/actual.js";

/** Lists all actual entries sorted by creation date descending. Returns all fields as lean documents. */
export async function listAllActuals() {
    const actuals = await Actual.find({})
        .sort({ createdAt: -1 })
        .lean();

    return actuals;
}