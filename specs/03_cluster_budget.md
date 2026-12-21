# Cluster and Budget Management

## Overview

This document describes the cluster and budget management functionality in the project, including create, edit, delete, and drag operations for both clusters and budget items.

## Data Model

### Cluster

```typescript
interface Cluster {
    _id: string;
    title: string;
    type: "income" | "expense";
    budgets: BudgetRow[];
    arrBudget: string[];  // Array of budget IDs in display order
}
```

### BudgetRow

```typescript
interface BudgetRow {
    id: string;
    title: string;
    tags: string[];
    note: string;
    type: "income" | "expense";
    done: boolean;
    amount: number;
    arrActual: string[];  // Array of actual entry IDs
}
```

## Cluster Operations

### Create Cluster
- User clicks "+cluster" button in TabBudget
- AddClusterModal opens with form fields
- Cluster is created and added to project
- Cluster order is tracked via `project.arrCluster`

### Edit Cluster
- User clicks cluster title in cluster header
- EditClusterModal opens with pre-filled form
- Changes are saved and reflected in UI
- Cluster header shows cluster type circle, title, and drag handle

### Delete Cluster
- User clicks delete button in cluster header
- Confirmation dialog appears
- Cluster is deleted if no budgets exist
- Project's `arrCluster` array is updated

### Drag Cluster
- Cluster can only be dragged when collapsed (content hidden)
- Grip vertical icon (grip handle) in cluster header shows only when collapsed
- Dragging reorders clusters
- Cluster order is saved via `project.arrCluster` on save click
- Drag cursor shows on grip icon: `cursor-grab` / `cursor-grabbing`

## Budget Operations

### Create Budget
- User clicks "+budget" button in cluster header
- AddBudgetForm opens with form fields
- Budget is created and added to cluster
- `cluster.arrBudget` is updated with new budget ID

### Edit Budget
- User clicks budget title (only clickable area in row)
- EditBudgetForm opens with pre-filled form
- Changes are saved and reflected in UI
- Hover on title shows cursor pointer (no underline)

### Delete Budget
- User selects budgets via checkboxes
- User clicks "selected X" dropdown menu
- User clicks "Delete" in dropdown
- Confirmation dialog appears
- Budgets without actuals are deleted
- Budgets with actuals show error (cannot delete)

### Drag Budget
- Budget rows are draggable only when cluster is expanded
- Drag handle is dot icon (2x2 px) in first column
- Dot icon has `cursor-grab` / `cursor-grabbing`
- Title cell is NOT draggable (click opens edit form)
- Other cells are NOT draggable
- Budget order is tracked via `changedBudgets` Map
- Order is saved to `cluster.arrBudget` on save click

## UI Components

### ClusterBudgetCard

Renders a single cluster with expandable content.

**Props:**
- `cluster`: Cluster data
- `budgets`: Array of budget rows
- `onDelete`: Cluster delete callback
- `onEdit`: Cluster edit callback
- `onAddBudget`: Add budget callback
- `onEditBudget`: Edit budget callback
- `onBudgetsChange`: Budgets change callback
- `setNodeRef`: Sortable node ref (from parent)
- `dragAttributes`: Drag handlers from SortableClusterItem

**Header structure:**
- Grip icon (only when collapsed)
- Expand/collapse button (ChevronUp/ChevronDown)
- Cluster type circle
- Cluster title (clickable, opens edit)
- Selected budgets dropdown (only when budgets selected)
- Add budget button
- Delete button

### SortableClusterItem

Wrapper component for cluster dragging in TabBudget.

**Props:**
- `id`: Cluster ID
- `cluster`: Cluster data
- All cluster operation callbacks

**Structure:**
- Wraps ClusterBudgetCard in sortable container
- Passes drag attributes to ClusterBudgetCard
- Handles cluster reordering

### SortableBudgetRow

Wrapper component for budget row dragging in ClusterBudgetCard.

**Props:**
- `budget`: BudgetRow data
- `isSelected`: Whether budget is selected
- `onSelect`: Budget selection callback
- `onCheckboxChange`: Checkbox change callback

**Structure:**
- First cell: Dot icon drag handle (only cell with drag listeners)
- Second cell: Checkbox
- Third cell: Budget title (clickable, opens edit form)
- Fourth cell: Tags
- Fifth cell: Type and Done badges
- Sixth cell: Amount

### TabBudget

Main budget management component.

**State:**
- `clusters`: Array of clusters
- `project`: Current project data
- `changedBudgets`: Map<clusterId, BudgetRow[]> for tracking budget order changes
- `isSaveDisabled`: Whether save button should be disabled
- Various modal state flags

**Operations:**
- `fetchClusters`: Load clusters for project
- `handleDragEnd`: Handle cluster reordering
- `handleSaveOrder`: Save cluster order and budget orders
- `handleDeleteCluster`: Delete cluster
- `handleAddBudget`: Trigger add budget modal
- `handleEditCluster`: Trigger edit cluster modal
- `handleEditBudget`: Trigger edit budget modal

**Save Flow:**
1. User drags clusters to reorder
2. User drags budget rows to reorder
3. User clicks save button
4. Cluster order saved to `project.arrCluster`
5. Budget order saved to each `cluster.arrBudget`

## Drag Behavior Summary

| Element | Draggable | Drag Handle | Click Action |
|---------|-----------|-------------|--------------|
| Cluster (collapsed) | Yes | Grip icon in header | N/A (grip is not clickable) |
| Cluster (expanded) | No | None | N/A |
| Budget title | No | None | Open edit form |
| Budget dot icon | Yes | First column cell | N/A |
| Budget checkbox | No | None | Toggle selection |
| Budget other cells | No | None | N/A |

## Technical Notes

### Drag Implementation
- Uses `@dnd-kit/core` and `@dnd-kit/sortable`
- Cluster dragging: `DndContext` in TabBudget with `SortableContext`
- Budget dragging: `DndContext` in ClusterBudgetCard with `SortableContext`
- Drag listeners attached to specific elements (not entire rows)

### Order Persistence
- Cluster order: `project.arrCluster` (array of cluster IDs)
- Budget order: `cluster.arrBudget` (array of budget IDs)
- Changes tracked in `changedBudgets` Map until save

### Cursor States
- Cluster grip (collapsed): `cursor-grab` / `cursor-grabbing`
- Budget title hover: `cursor-pointer` (no underline)
- Budget row (not title): `cursor-default`
- Budget dot icon: `cursor-grab` / `cursor-grabbing`