# 03_cluster_budget

## Overview

Project detail tab Budget displays clusters as draggable cards. Each card shows a table of budgets belonging to that cluster. Users can reorder clusters vertically and save the new order to `project.arrCluster`.

## Data model

### Project (existing)
- `arrCluster: ObjectId[]` - ordered list of cluster IDs

### Cluster (existing)
- `title: string`
- `type: 'income' | 'expense'`
- `project: ObjectId` - reference to project
- `arrBudget: ObjectId[]` - budgets belonging to this cluster
- `tags: string[]`
- `updatedBy: ObjectId`
- `createdAt: Date`

### Budget (existing)
- `title: string`
- `tags: string[]`
- `type: 'income' | 'expense'`
- `amount: number`
- `done: boolean`
- `project: ObjectId`
- `cluster: ObjectId`
- `arrActual: ObjectId[]`

## Frontend

### Pages/ProjectDetail

#### Updated Component: ClusterBudgetCard

**Props:**
- `cluster: Cluster`
- `budgets: BudgetRow[]`
- `onDelete: (clusterId: string) => void`
- `onEdit?: (cluster: Cluster) => void`
- `dragHandleProps?: React.ButtonHTMLAttributes<HTMLButtonElement> | null`

**BudgetRow data shape:**
```typescript
interface BudgetRow {
    id: string;           // budget._id
    title: string;        // budget.title
    tags: string[];       // budget.tags
    type: 'income' | 'expense';
    done: boolean;
    amount: number;
}
```

**Table columns:**
- `title` - budget title (single row)
- `tags` - each tag on its own row (multi-row display)
- `stat` - 2 rows: type (Income/Expense) and done status (Done/Pending)
- `amount` - formatted currency

**Empty state:** Shows "no budget" text when cluster has no budgets

**Styling:**
- Income type displayed in emerald-600
- Expense type displayed in rose-600
- Each budget row separated by border-bottom

### Services

#### Updated: frontend/src/services/cluster.ts

**Existing interfaces preserved:**
```typescript
export interface Cluster {
    _id: string;
    title: string;
    type: 'income' | 'expense';
    project: string;
    arrBudget: string[];
    tags?: string[];
    updatedBy: string;
    createdAt: string;
}
```

**Backend endpoint already implemented:**
- `GET /api/projects/:id/budget-data` - returns `{ project, clusters }` with budgets populated

## Backend

### Updated: backend/src/features/clusters/modules/get-budget.ts

**Changes:**
- Fetches all budgets for clusters in the project
- Groups budgets by cluster ID
- Returns budgets embedded in each cluster object

**New data structure:**
```typescript
clusters: {
    _id: string;
    title: string;
    type: 'income' | 'expense';
    arrBudget: string[];
    project: string;
    updatedBy: string;
    createdAt: string;
    budgets: {
        id: string;
        title: string;
        tags: string[];
        type: 'income' | 'expense';
        done: boolean;
        amount: number;
    }[];
}[]
```

### Existing endpoint

The endpoint `GET /api/projects/:id/budget-data` now returns clusters with budgets populated.

## User flow

1. User navigates to Project Detail
2. Clicks "Budget" tab
3. System fetches project clusters and budgets via `/api/projects/:id/budget-data`
4. Clusters render as cards with budgets table
5. Each budget row shows: title, tags (multi-row), stat (type + done), amount
6. User drags cards to reorder
7. User clicks "Save Order" button
8. System calls PATCH endpoint with new clusterIds array
9. Success toast shown, order persisted

## Clarified behavior

- **Save order button.** User drags to reorder, must click "Save Order" to persist changes to `project.arrCluster`. Save button appears next to "Add Cluster" button.
- **Drag handle.** Card-level drag enabled by dnd-kit SortableItem.
- **Add Cluster.** Opens modal to create new cluster, auto-adds cluster ID to `project.arrCluster`.
- **Budget table columns.** `title`, `tags` (multi-row), `stat` (2 rows: type + done), `amount`
- **Empty state.** When cluster has no budgets, display "no budget" text in card content

## Dependencies

- dnd-kit/core (installed)
- dnd-kit/sortable (installed)
- dnd-kit/utilities (installed)

## Implementation order

1. **Backend: Update get-budget.ts** (populate budgets per cluster in cluster objects)
2. **Frontend: Update BudgetRow type definition** (data shape for budget table rows in cluster.ts)
3. **Frontend: Update ClusterBudgetCard component** (render table with title, tags multi-row, stat 2-row, amount)
4. **Frontend: Implement empty state** ("no budget" text when budgets array is empty)
5. **Frontend: Update TabBudget** (pass budgets to ClusterBudgetCard)
6. **Verification: Test UI** in browser to confirm table renders correctly