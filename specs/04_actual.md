# 04_actual

- create APIs and functions for actual model (backend/src/models/actual.ts)
- create API for clone-to-actual (user selects 1+ budget via checkbox, click menu → clone to actual sub-menu)
- newly created actualId insert to last budget.arrActual and project.arrActual
- create API for delete actual (hard delete)
- deleted actualId remove from budget.arrActual and project.arrActual

## Data Model

### Actual (existing schema)

```typescript
interface ActualDoc {
    _id: string;
    title: string;
    note?: string;
    tags: string[];
    active: boolean;
    done: boolean;          // inherited from budget
    type: 'income' | 'expense';
    amount: number;
    project: Schema.Types.ObjectId;
    cluster: Schema.Types.ObjectId;
    budget: Schema.Types.ObjectId;  // linked to source budget
    transaction: Schema.Types.ObjectId | null;
    exDate: Date;
    assignedTo: Schema.Types.ObjectId | null;
    updatedAt: Date;
    updatedBy: Schema.Types.ObjectId;
    createdAt: Date;
}
```

## Clone-to-Actual Flow

### User Action

1. User selects 1+ budgets via checkboxes in UI
2. User clicks "selected X" dropdown menu
3. User clicks "Clone to actual" sub-menu item
4. System creates actual entry for each selected budget

### Backend Behavior

For each selected budget:
- Copy: title, note, tags, type, amount, done from budget
- Set actual.project from budget.project
- Set actual.cluster from budget.cluster
- Set actual.budget = budget._id (auto-link)
- Insert actual._id into budget.arrActual
- Insert actual._id into project.arrActual

## Delete Actual Flow

### User Action

1. User selects 1+ actual entries via checkboxes in UI
2. User clicks "selected X" dropdown menu
3. User clicks "Delete" sub-menu item
4. Confirmation dialog appears
5. System hard deletes actual documents and removes IDs from arrays

### Backend Behavior

For each selected actual:
- Hard delete actual document from database
- Remove actual._id from budget.arrActual (for the linked budget)
- Remove actual._id from project.arrActual (for the project)

## Implementation

### Phase 1: Create APIs and Functions for Actual Model

#### File Structure

```
backend/src/features/actuals/
├── apis/
│   ├── create.ts
│   ├── create-multiple.ts
│   ├── delete.ts
│   └── index.ts
├── modules/
│   ├── create.ts
│   ├── create-multiple.ts
│   ├── delete.ts
│   └── list-by-project.ts
```

#### 1.1 Module: `backend/src/features/actuals/modules/create.ts`

Create single actual from budget ID.

**Input:**

```typescript
interface CloneBudgetToActualInput {
    budgetId: string;
    project: string;
    updatedBy: string;
}
```

**Behavior:**
- Validate budget exists and belongs to project
- Copy budget fields: title, note, tags, type, amount, done
- Create actual with budget.cluster, budget.project
- Set actual.budget = budget._id
- Push actual._id to budget.arrActual
- Push actual._id to project.arrActual

#### 1.2 Module: `backend/src/features/actuals/modules/create-multiple.ts`

Batch create actuals from multiple budget IDs.

**Input:**

```typescript
interface CloneBudgetsToActualsInput {
    budgetIds: string[];
    project: string;
    updatedBy: string;
}
```

**Behavior:**
- Validate all budgetIds belong to project
- Create actual for each budget
- Update all budget.arrActual arrays
- Update project.arrActual once with all IDs

#### 1.3 Module: `backend/src/features/actuals/modules/list-by-project.ts`

Get all actuals for a project.

**Input:**

```typescript
interface ListActualsInput {
    projectId: string;
}
```

#### 1.4 Module: `backend/src/features/actuals/modules/delete.ts`

Hard delete actual and remove from arrays.

**Input:**

```typescript
interface DeleteActualInput {
    actualId: string;
}
```

**Behavior:**
- Find actual and get budget/project references
- Hard delete actual document
- Pull actual._id from budget.arrActual
- Pull actual._id from project.arrActual

### Phase 2: API Routes

#### 2.1 API: `backend/src/features/actuals/apis/create.ts`

```
POST /api/actuals
```

**Request body:**

```json
{
    "budgetId": "string (24 hex chars)",
    "project": "string (24 hex chars)",
    "updatedBy": "string (24 hex chars)"
}
```

**Response (201):**

```json
{
    "_id": "string",
    "title": "string",
    "type": "income" | "expense",
    "amount": number,
    "done": boolean,
    "budget": "string",
    "cluster": "string",
    "project": "string"
}
```

#### 2.2 API: `backend/src/features/actuals/apis/create-multiple.ts`

```
POST /api/actuals/batch
```

**Request body:**

```json
{
    "budgetIds": ["string", "string", ...],
    "project": "string (24 hex chars)",
    "updatedBy": "string (24 hex chars)"
}
```

**Response (201):**

```json
{
    "created": number,
    "actualIds": ["string", "string", ...]
}
```

#### 2.3 API: `backend/src/features/actuals/apis/index.ts`

Register all actual routes.

#### 2.4 API: `backend/src/features/actuals/apis/delete.ts`

```
DELETE /api/actuals/:id
```

**Response (200):**

```json
{
    "deleted": true
}
```

### Phase 3: Register Routes

Update `backend/src/app.ts`:

```typescript
import actualsRoutes from './features/actuals/apis/index.js';

// In app():
await fastify.register(actualsRoutes);
```

### Phase 4: Verify Arrays Updated on Delete

1. Delete actual, verify it is removed from budget.arrActual
2. Delete actual, verify it is removed from project.arrActual
3. Confirm actual document no longer exists in database

## Verification Steps

### Create Operations

1. Create actual via API, verify MongoDB contains correct data
2. Clone 2-3 budgets at once, verify all arrays updated
3. Check ownership: actual.cluster matches budget.cluster
4. Check budget.link: actual.budget references source budget
5. Verify done status inheritance: actual.done matches budget.done

### Delete Operations

6. Delete actual, verify it is removed from budget.arrActual
7. Delete actual, verify it is removed from project.arrActual
8. Confirm actual document no longer exists in database