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

## Frontend

### Pages/ProjectDetail

#### New components

- **ClusterBudgetCard**
  - Props: `{ cluster: Cluster; budgets: Budget[]; type: 'income' | 'expense' }`
  - Renders cluster title, type badge, budgets table
  - Budgets table columns: Category, Description, Amount
  - Uses dnd-kit SortableItem wrapper

- **ClusterBudgetList**
  - Props: `{ clusters: Cluster[]; budgetsByCluster: Record<string, Budget[]>; onReorder: (clusterIds: string[]) => void; onSave: () => void }`
  - Renders array of ClusterBudgetCard
  - Implements vertical drag-and-drop with dnd-kit
  - Save button next to "Add Cluster" button

#### Existing file: ProjectDetail/index.tsx

**State changes**
- Add `clusters: Cluster[]` state
- Add `budgetsByCluster: Record<string, Budget[]>` state
- Add `loadingClusters: boolean` state

**Effects**
- Fetch project info (existing)
- Fetch clusters for project when project loads
- Fetch all budgets, group by cluster

**Tab Budget rendering**
- Replace existing budget table with ClusterBudgetList
- Show loading state or empty state if no clusters

**New endpoints**
- `GET /api/projects/:id/clusters` - list clusters for project
- `PATCH /api/projects/:id/clusters/order` - update arrCluster order

### Services

#### New file: frontend/src/services/cluster.ts

```typescript
export interface Cluster {
    _id: string
    title: string
    type: 'income' | 'expense'
    project: string
    arrBudget: string[]
    tags: string[]
    updatedBy: string
    createdAt: string
}

export interface Budget {
    _id: string
    title: string
    amount: number
    flow: 'income' | 'expense'
    category: string
    description: string
}

export const clusterService = {
    fetchClustersByProject(projectId: string): Promise<Cluster[]>
    reorderClusters(projectId: string, clusterIds: string[]): Promise<void>
}
```

## Backend

### New module: features/clusters

#### File: backend/src/features/clusters/modules/list-by-project.ts

```typescript
export async function listClustersByProject(projectId: string): Promise<Cluster[]>
```

- Validates project exists
- Returns clusters sorted by position in project.arrCluster
- Populates cluster data

#### File: backend/src/features/clusters/apis/list.ts

- `GET /api/projects/:id/clusters`
- Returns list of Cluster documents
- Validation: project ID format, project exists

#### File: backend/src/features/clusters/modules/update-order.ts

```typescript
export async function updateClusterOrder(projectId: string, clusterIds: string[]): Promise<Project>
```

- Validates all cluster IDs belong to project
- Updates `project.arrCluster` with new order
- Saves project

#### File: backend/src/features/clusters/apis/order.ts

- `PATCH /api/projects/:id/clusters/order`
- Body: `{ clusterIds: string[] }`
- Updates project.arrCluster
- Returns updated project

### Model extensions

#### File: backend/src/features/projects/modules/get-info.ts

**Current response schema includes:**
- `arrCluster: ObjectId[]` - just the IDs

**No changes needed** - clusters are fetched separately via dedicated endpoint

## User flow

1. User navigates to Project Detail
2. Clicks "Budget" tab
3. System fetches project clusters and budgets
4. Clusters render as cards with their budgets
5. User drags cards to reorder
6. User clicks "Save Order" button
7. System calls PATCH endpoint with new clusterIds array
8. Success toast shown, order persisted

## Clarified behavior

- **Save order button.** User drags to reorder, must click "Save Order" to persist changes to `project.arrCluster`. Save button appears next to "Add Cluster" button.
- **Drag handle.** Card-level drag enabled by dnd-kit SortableItem.
- **Add Cluster.** Opens modal to create new cluster, auto-adds cluster ID to `project.arrCluster`.

## Dependencies

- dnd-kit/core (installed)
- dnd-kit/sortable (installed)
- dnd-kit/utilities (installed)

## Implementation order

1. Backend: fetch clusters by project
2. Backend: update cluster order
3. Frontend: fetch and display clusters
4. Frontend: drag-and-drop implementation
5. Frontend: save order functionality