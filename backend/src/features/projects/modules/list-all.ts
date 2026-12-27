import { Project, type ProjectDoc } from "../../../models/project.js";

export type SortField = "code" | "title" | "typ" | "active" | "done" | "stDate" | "endDate" | "createdAt";
export type SortOrder = "asc" | "desc";

export interface ListProjectsQuery {
    active?: boolean;
    done?: boolean;
    typ?: ProjectDoc["typ"];
    code?: string;
    title?: string;
    year?: string;
    tags?: string;
    page?: number;
    limit?: number;
    sortField?: SortField;
    sortOrder?: SortOrder;
}

/** Lists projects with filtering, pagination, and sorting. Filters by active, done, typ, code/title, year, tags. Returns data array and total count. */
export async function listAllProjects(query: ListProjectsQuery = {}) {
    const filter: Record<string, unknown> = {};
    if (query.active !== undefined) filter.active = query.active;
    if (query.done !== undefined) filter.done = query.done;
    if (query.typ) filter.typ = query.typ;
    if (query.code) {
        filter["$or"] = [
            { code: { $regex: query.code, $options: "i" } },
            { title: { $regex: query.code, $options: "i" } },
        ];
    }
    if (query.year) {
        const start = new Date(parseInt(query.year), 0, 1);
        const end = new Date(parseInt(query.year) + 1, 0, 1);
        filter.stDate = { $gte: start, $lt: end };
    }
    if (query.tags) {
        const tagList = query.tags.split(",").map(t => t.trim());
        filter.tags = { $in: tagList };
    }

    const sort: Record<string, 1 | -1> = {};
    const sortField = query.sortField ?? "createdAt";
    const sortOrder = query.sortOrder ?? "desc";
    sort[sortField] = sortOrder === "asc" ? 1 : -1;

    const [data, total] = await Promise.all([
        Project.find(filter as any)
            .sort(sort)
            .lean(),
        Project.countDocuments(filter as any),
    ]);

    return {
        data,
        total,
    };
}