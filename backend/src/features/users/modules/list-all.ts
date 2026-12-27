import { User, type UserDoc } from "../../../models/user.js";

export type SortField = "username" | "email" | "role" | "type" | "deposit" | "createdAt" | "lastAccess";
export type SortOrder = "asc" | "desc";

export interface ListUsersQuery {
    role?: UserDoc["role"];
    type?: UserDoc["type"];
    username?: string;
    page?: number;
    limit?: number;
    sortField?: SortField;
    sortOrder?: SortOrder;
}

/** Lists users with optional filtering by role/type/username and pagination/sorting. Excludes password field. Returns data array and total count. */
export async function listAllUsers(query: ListUsersQuery = {}) {
    const filter: Record<string, unknown> = {};
    if (query.role) filter.role = query.role;
    if (query.type) filter.type = query.type;
    if (query.username) {
        // Search by username OR email substring
        filter["$or"] = [
            { username: { $regex: query.username, $options: "i" } },
            { email: { $regex: query.username, $options: "i" } },
        ];
    }

    const sort: Record<string, 1 | -1> = {};
    const sortField = query.sortField ?? "createdAt";
    const sortOrder = query.sortOrder ?? "desc";
    sort[sortField] = sortOrder === "asc" ? 1 : -1;

    const [data, total] = await Promise.all([
        User.find(filter as any)
            .select("-password")
            .sort(sort)
            .lean(),
        User.countDocuments(filter as any),
    ]);

    return {
        data,
        total,
    };
}