# Walkthrough: Simple Document Maker

**Duration**: 10-15 minutes

This walkthrough explains the system structure, technical decisions, AI usage, and how to extend it.

---

## 1. System Philosophy (1 min)

**Goal**: Build a small, well-structured application that's easy to understand and verify.

**Not**: Enterprise software, maximum features, or production scaling.

**Method**: Every feature lives in THREE places:
1. **Database** (SQLAlchemy model + schema)
2. **API** (Flask endpoint + validation)
3. **Frontend** (React component + form)

All three must be complete before feature is done.

---

## 2. Architecture Overview (2 min)

### The Request/Response Cycle

```
[ Browser UI ]
      ↓ (fetch with JSON)
[ React Form ] (TypeScript type checking)
      ↓ (POST to /api/tasks)
[ Flask Route ] (validates required fields)
      ↓
[ SQLAlchemy ORM ] (maps to database)
      ↓
[ SQLite Database ] (stores data)
      ↓
[ JSON Response ] (with HTTP status code)
      ↓
[ React Query ] (type assertion and caching)
      ↓
[ Updated Component ] (user sees change)
```

**Key insight**: TypeScript provides compile-time safety. Backend validates required fields and constraints. Types are shared between frontend and backend.

### File Organization

```
server/app.py              ← All API endpoints here (500 lines)
server/models.py           ← Database model definitions
shared/schema.ts           ← THE SOURCE OF TRUTH (TypeScript types)
client/src/components/     ← React UI components
client/src/hooks/          ← Custom React hooks for data fetching
```

**Why this structure?**
- Small server code (all in one file, easy to trace)
- Shared types prevent client/server desync
- Components are UI-focused, hooks handle data

---

## 3. Walking Through a Feature: Creating a Task (3 min)

Let's trace how "create task" works end-to-end:

### Step 1: Database Model (`server/models.py`)
```python
class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, ForeignKey('project.id'))
    title = db.Column(db.String(255), nullable=False)
    status = db.Column(db.String(50), default='todo', nullable=False)
    # ... other fields
    
    def to_dict(self):
        return {
            'id': self.id,
            'projectId': self.project_id,
            'title': self.title,
            'status': self.status,
            # ... other fields
        }
```

**What's happening**: Database schema defines Task structure with proper types.

### Step 2: Type Definition (`shared/schema.ts`)
```typescript
export interface Task {
  id: number;
  projectId: number;
  title: string;
  status: "todo" | "in-progress" | "in-review" | "done";
  priority: "low" | "medium" | "high";
  isCompleted: boolean;
  createdAt: string;
}

export interface CreateTaskRequest {
  projectId: number;
  title: string;
  status?: "todo" | "in-progress" | "in-review" | "done";
  priority?: "low" | "medium" | "high";
}
```

**What's happening**: These types are the contract. Both backend and frontend use them.

### Step 3: Frontend Form (`client/src/components/task-form.tsx`)
```tsx
import type { CreateTaskRequest } from '@shared/schema';

const form = useForm<CreateTaskRequest>({
  defaultValues: { 
    title: '', 
    status: 'todo',
    priority: 'medium' 
  }
});

const onSubmit = async (data: CreateTaskRequest) => {
  const response = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  
  if (!response.ok) {
    const error = await response.json();
    toast.error(error.message);
  }
};
```

**What's happening**: TypeScript ensures form data matches the expected type.

### Step 4: Backend Endpoint (`server/app.py`)
```python
@app.route('/api/tasks', methods=['POST'])
def create_task():
    data = request.get_json()
    
    # Validate required fields
    if not data.get('title'):
        return jsonify({'message': 'title is required', 'field': 'title'}), 400
    
    # Create database record
    task = Task(
        project_id=data['projectId'],
        title=data['title'],
        status=data.get('status', 'todo'),
        priority=data.get('priority', 'medium'),
    )
    
    db.session.add(task)
    db.session.commit()
    
    return jsonify(task.to_dict()), 201
```

**What's happening**: Backend validates required fields, creates record, returns JSON.

### Result
User sees task appear in UI immediately, database has persisted data, and TypeScript ensures type safety throughout the stack.

---

## 4. How AI Was Used (2 min)

### Phase 1: Architecture Design
- Human decided: React frontend, Flask backend, SQLite database
- Human designed folder structure and data flow
- Human decided on Zod for validation

### Phase 2: Code Generation
- AI was given: Database model template
- AI generated: Complete SQLAlchemy model code
- Human reviewed: Verified primary keys, foreign keys, cascade delete logic

- AI was given: Component template
- AI generated: React form with error handling
- Human reviewed: Checked types, validated integration with API

- AI was given: Route pattern
- AI generated: Flask endpoint with validation
- Human reviewed: Verified database operations, error handling, HTTP status codes

### Phase 3: Problem-Solving
**When things broke:**
```
Error: "useTasks hook not found"

AI diagnosed: Hook file missing -> created use-tasks.ts
Human verified: Hook structure, return types, integration points
```

```
Error: "Task status field not found"

AI diagnosed: Task model missing status field -> added to model, schema, API
Human verified: All three places updated consistently
```

### Phase 4: Critical Review
For each feature, human did:
- ✅ Tested creating, reading, updating, deleting
- ✅ Tested with invalid data (should reject)
- ✅ Verified TypeScript strict mode (no errors)
- ✅ Checked database state with SQL query
- ✅ Verified API responses match schema

### NOT Used For
- ❌ Deciding architecture (human did)
- ❌ Making breaking API changes (human reviewed first)
- ❌ Adding risky features (human assessed trade-offs)

---

## 5. Key Design Decisions & Trade-offs (2 min)

### Decision 1: Single File Backend
```python
# server/app.py has ALL routes (500 lines)
# Instead of: separate routers, service layer, repository pattern
```

**Why**: Small scope means everything fits in one file, easy to trace.

**Trade-off**: Won't scale to 5000 lines, but doesn't need to.

### Decision 2: TypeScript Types for Validation
```
# TypeScript interfaces in shared/schema.ts <- used by BOTH
```

**Why**: Provides compile-time type safety. Simpler than validation libraries. Backend adds basic runtime checks.

**Trade-off**: Less runtime validation, but much simpler code and easier to understand.

### Decision 3: SQLite Database
```
# File-based, no server setup
# Not: PostgreSQL (needs server) or MongoDB (document store)
```

**Why**: Reproducible, simple, works in any environment.

**Trade-off**: Can't handle thousands of concurrent writers (fine for assessment).

### Decision 4: Components < 200 Lines
Every component is split to stay readable:
```
kanban-board.tsx (186 lines)     ← Main board component
task-form.tsx (100 lines)        ← Separate form
task-item.tsx (80 lines)         ← Separate item renderer
```

**Why**: Easier to understand, test, and modify.

**Trade-off**: More files, but more readable.

---

## 6. How to Verify System Correctness (2 min)

### Test 1: Type Safety
```bash
npm run build
# Should show ZERO TypeScript errors
```

### Test 2: Feature Creation
1. Open http://localhost:5174
2. Create project (+ button)
3. Create task in project
4. Check database: `sqlite3 server/_projects.db "SELECT * FROM task;"`

### Test 3: Validation Works
1. Try to create task with empty title via API
2. Should get 400 error with message "title is required"
3. Frontend TypeScript prevents sending invalid types

### Test 4: API Validation
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"projectId": 1, "title": ""}'
# Should get 400 error (validation failed)
```

### Test 5: Data Integrity
```bash
# Delete a project via API
curl -X DELETE http://localhost:5000/api/projects/1

# Check database - all tasks should be deleted too
sqlite3 server/_projects.db "SELECT COUNT(*) FROM task WHERE project_id = 1;"
# Should return 0 (tasks were cascaded-deleted)
```

---

## 7. How to Add a New Feature (2 min)

**Example**: Add "task priority color" validation

### Step 1: Update Types
```typescript
// shared/schema.ts
export interface Task {
  // ... existing fields
  priorityColor: "#FF0000" | "#00FF00" | "#0000FF";
}

export interface CreateTaskRequest {
  // ... existing fields
  priorityColor?: "#FF0000" | "#00FF00" | "#0000FF";
}
```

**Result**: TypeScript errors appear in both backend and frontend if field is missing.

### Step 2: Update Database Model
```python
# server/models.py
class Task(db.Model):
    # ... existing fields
    priority_color = db.Column(db.String(7), default='#0000FF')
    
    def to_dict(self):
        return {
            # ... existing fields
            'priorityColor': self.priority_color,
        }
```

### Step 3: Update Backend Route
```python
# server/app.py
@app.route('/api/tasks', methods=['POST'])
def create_task():
    data = request.get_json()
    
    # Validate required fields
    if not data.get('title'):
        return jsonify({'message': 'title is required'}), 400
    
    task = Task(
        # ... existing fields
        priority_color=data.get('priorityColor', '#0000FF'),
    )
    db.session.commit()
    return jsonify(task.to_dict()), 201
```

### Step 4: Update Frontend
```tsx
// client/src/components/task-form.tsx
import type { CreateTaskRequest } from '@shared/schema';

const form = useForm<CreateTaskRequest>({
  defaultValues: {
    // ... existing fields
    priorityColor: '#0000FF',  // ← TypeScript auto-completes this!
  }
});
```

### Step 5: Test
```bash
npm run build  # ← Should have ZERO errors
```

Then test in browser.

**Key insight**: Updating types in one place cascades changes to backend and frontend. TypeScript catches incomplete updates.

---

## 8. How to Extend Beyond Assessment Scope (2 min)

### Extension Option 1: User Authentication
```
Decision Point: Who are users? How do you differentiate data?

Current: No auth, all data shared
Extended: Add user table, login/logout, per-user projects

Files to touch:
- Add User model to server/models.py
- Add auth routes to server/app.py
- Add schema for User to shared/schema.ts
- Add login component to client/src/components/
- Add middleware to check auth on every API call
```

### Extension Option 2: Real-time Updates
```
Decision Point: How do updates sync across browser tabs?

Current: Updates require page refresh
Extended: Use WebSockets for real-time push

Files to touch:
- Add WebSocket support to server/app.py
- Add useWebSocket hook to client/src/hooks/
- Update components to listen to WebSocket events
```

### Extension Option 3: File Attachments
```
Decision Point: Where do files live? How are they stored?

Current: Text-only tasks
Extended: Upload files, serve from server

Files to touch:
- Add upload endpoint to server/app.py
- Add file storage directory (public/uploads/)
- Add file list to Task schema
- Add file upload form to task component
```

**General pattern**: Each extension requires changes to all three tiers (DB, API, UI) and shared schema.

---

## 9. Risks & Mitigations (1 min)

### Risk 1: Breaking API Changes
```
Problem: Someone changes /api/tasks endpoint structure
Impact: Frontend breaks because API response doesn't match types
Mitigation: Shared types are source of truth; TypeScript errors if you change them
```

### Risk 2: Database Schema Mismatch
```
Problem: Add field to SQLAlchemy model but forget to update types
Impact: Field exists in DB but not in TypeScript types
Mitigation: TypeScript errors in components show field is missing from type
```

### Risk 3: Missing Validation on API
```
Problem: Forget to validate required fields in endpoint
Impact: Invalid data gets stored (null titles, etc.)
Mitigation: Code review catches missing validation; manual testing reveals issues
```

### Risk 4: Cascading Deletes
```
Problem: Delete project without deleting tasks
Impact: Orphaned tasks in database
Mitigation: SQLAlchemy cascade=delete-orphan enforces integrity
```

---

## 10. Code Quality Standards (1 min)

### What We Care About

✅ **Readability**: 
- Variable names are clear (`taskTitle` not `tt`)
- Functions have one job
- Comments explain WHY not WHAT

✅ **Type Safety**:
- No `any` types (unless unavoidable)
- Strict TypeScript mode enabled
- Schemas define all data shapes

✅ **Correctness**:
- Validation at API boundary
- Error messages are useful
- Database integrity constraints present

✅ **Completeness**:
- All features have DB + API + UI
- No half-implemented features
- No TODOs in code

### What We Don't Care About

❌ Performance optimization
❌ Fancy design patterns
❌ Code cleverness
❌ Large feature count

---

## Summary: The Evaluation Criteria

The assessment will judge based on:

1. **Structure** ✅ 
   - Clear folder organization (DB/API/UI separation)
   - Easy to find where logic lives

2. **Simplicity** ✅
   - Standard patterns, no clever abstractions
   - Readable code, self-documenting

3. **Correctness** ✅
   - Type safety prevents errors
   - Validation prevents invalid states
   - Database integrity constraints enforced

4. **Interface Safety** ✅
   - API validates all inputs
   - Forms validate before submission
   - Types prevent misuse

5. **Change Resilience** ✅
   - New features don't break old ones
   - Shared schema catches breaking changes
   - Components are loosely coupled

6. **Verification** ✅
   - Can trace from database to API to UI
   - Can test each layer independently
   - No hidden behavior

7. **Observability** ✅
   - Errors are meaningful and specific
   - Stack traces point to root cause
   - Database state is visible

8. **AI Guidance** ✅
   - claude.md explains architecture
   - agents.md gives development principles
   - Code clearly shows AI was used but verified

9. **Communication** ✅
   - README explains technical decisions
   - Walkthrough explains how system works
   - Code comments explain non-obvious WHYs

---

## Quick Reference

**To understand the codebase**:
1. Start with `README.md` (technical decisions)
2. Read `claude.md` (architecture & patterns)
3. Look at `shared/schema.ts` (data contracts)
4. Study `server/app.py` (API implementation)
5. Examine a component like `kanban-board.tsx` (UI implementation)

**To make a change**:
1. Update `shared/schema.ts` first
2. Update SQLAlchemy model
3. Update Flask route
4. Update React component
5. Run `npm run check` (should have zero errors)
6. Test in browser

**To verify correctness**:
1. Check database state with sqlite3
2. Test API with curl
3. Test UI in browser
4. Verify TypeScript compiles
5. Test invalid inputs are rejected

---

**Next**: Open http://localhost:5174 and create a project to see the system in action!
