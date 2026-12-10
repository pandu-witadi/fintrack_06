import { User, type UserDoc } from "../../../models/user.js";

export interface ListUsersQuery {
    role?: UserDoc["role"];
    type?: UserDoc["type"];
    page?: number;
    limit?: number;
}

export async function listAllUsers(query: ListUsersQuery = {}) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const filter: Record<string, unknown> = {};
    if (query.role) filter.role = query.role;
    if (query.type) filter.type = query.type;

    const [data, total] = await Promise.all([
        User.find(filter)
            .select("-password")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
        User.countDocuments(filter),
    ]);

    return {
        data,
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
    };
}
