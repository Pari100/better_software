# Simple Document Maker

A small, full-stack project management application demonstrating clean architecture, proper type safety, and AI-guided development.

## Assessment Context

This project was built to satisfy the requirements:
- **Backend**: Python + Flask REST API ✅
- **Frontend**: React with TypeScript ✅
- **Database**: Relational database (SQLite) ✅
- **Documentation**: Technical decisions, AI guidance, walkthrough ✅

**Philosophy**: Small, well-structured system > large feature-rich system. Focus on clarity, correctness, and maintainability.

---

## Technical Decisions

### Why These Tools?

#### Python + Flask for Backend
**Decision**: Use Python 3.12 with Flask (not Django, FastAPI, or other frameworks)

**Rationale**:
- Flask is minimal and explicit (can see all code paths)
- SQLAlchemy provides strong ORM without full Django overhead
- Single file (`server/app.py`) is understandable for small scope
- Types can be verified via return annotations
- Error handling is visible, not magical

**Trade-off**: Sacrificed automatic OpenAPI/Swagger docs for simplicity

#### React + TypeScript for Frontend
**Decision**: Use React 18 with TypeScript strict mode

**Rationale**:
- React components are explicit and composable
- TypeScript prevents whole categories of runtime errors
- Strict mode catches missing null checks, incomplete types
- React ecosystem is stable and well-documented
- Component boundaries are clear

**Trade-off**: More typing upfront saves refactoring later

#### SQLite for Database
**Decision**: Use SQLite with SQLAlchemy ORM (not PostgreSQL, MongoDB)

**Rationale**:
- No server setup needed (file-based)
- File can be committed to repo for reproducibility
- SQLAlchemy handles SQL generation correctly
- Schema changes are straightforward
- Transactions work correctly for data integrity

**Trade-off**: Single-writer limitation (not an issue for assessment scope)

#### TypeScript Types for Validation
**Decision**: Use TypeScript interfaces in `shared/schema.ts` with basic runtime checks

**Rationale**:
- TypeScript provides compile-time type safety
- Simpler codebase without additional validation library
- Backend performs basic validation (required fields, length limits)
- Frontend uses TypeScript to prevent type errors
- Easier to understand and maintain

**Trade-off**: Less runtime validation on API boundary, but simpler code. We prioritize readability and simplicity for this assessment scope.

---

## Architecture

### Data Flow

```
User Action (UI Click)
    ↓
React Component (TypeScript type checking)
    ↓
API Fetch (with JSON)
    ↓
Flask Route Handler (basic validation)
    ↓
SQLAlchemy ORM → SQLite Database
    ↓
JSON Response
    ↓
React Query (type assertion) → React State Update → Re-render
```

**Key Principle**: TypeScript provides compile-time safety. Backend validates required fields and constraints. Types are defined once in `shared/schema.ts` and used throughout.

### Folder Structure

```
server/                 # Python Flask backend
├── app.py             # REST API, all routes, error handling
├── models.py          # SQLAlchemy ORM models
├── db.ts              # Database initialization
├── routes.ts          # Shared route definitions
└── storage.ts         # Data persistence helpers

client/                # React frontend
├── src/
│   ├── App.tsx        # Router, layout structure
│   ├── components/
│   │   ├── layout.tsx       # Sidebar navigation
│   │   ├── dashboard.tsx    # Project list
│   │   ├── project-details.tsx # Task view
│   │   ├── kanban-board.tsx # Task Kanban
│   │   ├── task-comments.tsx # Comments UI
│   │   ├── task-dependencies.tsx # Dependencies
│   │   ├── task-templates.tsx # Templates
│   │   ├── notifications-panel.tsx # Notifications
│   │   └── ui/          # shadcn components (read-only)
│   ├── hooks/
│   │   ├── use-projects.ts
│   │   ├── use-tasks.ts
│   │   └── use-toast.ts
│   ├── lib/
│   │   ├── utils.ts
│   │   └── queryClient.ts
│   └── pages/
│       └── [page components]
│
shared/                # Shared types
├── schema.ts         # TypeScript interfaces (source of truth)
└── routes.ts         # API route definitions with type helpers

claude.md            # AI guidance for this specific project
agents.md            # Principles for AI agent interaction
```

**Decision**: Shared folder at root level emphasizes it's the contract between backend and frontend.

---

## Database Schema

### Models and Relationships

```
Project
├── id (primary key)
├── name (required, string)
├── description (optional)
├── status (active/archived)
├── color (visual grouping)
└── created_at

Task (belongs to Project)
├── id (primary key)
├── project_id (foreign key, cascade delete)
├── title (required)
├── is_completed (boolean)
├── priority (low/medium/high)
├── due_date (optional)
├── status (todo/in-progress/in-review/done) [for Kanban]
└── created_at

TaskComment (belongs to Task)
├── id (primary key)
├── task_id (foreign key, cascade delete)
├── author (string)
├── content (text)
└── created_at

TaskDependency (many-to-many)
├── id (primary key)
├── task_id (foreign key)
├── depends_on_task_id (foreign key)
└── created_at

TaskTemplate
├── id (primary key)
├── project_id (foreign key)
├── name (required)
└── created_at

Notification
├── id (primary key)
├── type (info/warning/error/success)
├── title (required)
├── message (optional)
├── is_read (boolean)
└── created_at
```

**Design Decision**: Use SQLAlchemy's `cascade='all,delete-orphan'` to ensure data integrity (deleting a project automatically deletes its tasks).

---

## API Contracts

### Core Patterns

All API responses follow this structure:
```json
// Success (2xx)
{ "id": 1, "name": "Project", "created_at": "2026-02-16T..." }

// Error (4xx/5xx)
{ "error": "Task not found: task_id=123" }
```

**Validation**: Every endpoint validates input with basic checks:
```python
@app.route('/api/tasks', methods=['POST'])
def create_task():
    data = request.get_json()
    
    # Validate required fields
    if not data.get('title'):
        return jsonify({'message': 'title is required', 'field': 'title'}), 400
    
    # ... proceed with validated data
```

### Endpoints

**Projects**
- `GET /api/projects` → List all projects
- `POST /api/projects` → Create new project
- `GET /api/projects/:id` → Get project with tasks
- `PUT /api/projects/:id` → Update project
- `DELETE /api/projects/:id` → Delete project (cascades to tasks)

**Tasks**
- `POST /api/tasks` → Create task
- `PUT /api/tasks/:id` → Update task (including status for Kanban)
- `DELETE /api/tasks/:id` → Delete task

**Comments, Dependencies, Templates, Notifications**
- Full CRUD operations available for each
- See `server/app.py` for exact endpoints

---

## Frontend Architecture

### Component Pattern

Each feature follows this pattern:

```tsx
// 1. Import types from shared schema
import type { Task, CreateTaskRequest } from "@shared/schema";

// 2. Fetch data via custom hook
const { data: tasks, isLoading, error } = useTasks(projectId);

// 3. Handle forms with React Hook Form
const form = useForm<CreateTaskRequest>({
  defaultValues: { title: '', priority: 'medium', status: 'todo' }
});

// 4. Show loading/error states
if (isLoading) return <Skeleton />;
if (error) return <ErrorAlert message={error.message} />;

// 5. Render UI
return (
  <div>
    {tasks?.map(task => <TaskItem key={task.id} task={task} />)}
  </div>
);
```

---

## Type Safety Strategy

### Single Source of Truth for Types

File: `shared/schema.ts`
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

**Benefits**:
1. TypeScript enforces types at compile time
2. Frontend and backend share same type definitions
3. If types change, TypeScript errors appear in both places
4. Simple interfaces are easy to understand
5. No additional validation library needed

**Trade-off**: Less runtime validation, but simpler codebase. Backend performs basic checks for required fields and constraints.

---

## How AI Was Used

### Code Generation
AI helped generate:
- ✅ REST API boilerplate endpoints
- ✅ React component templates and hooks
- ✅ SQLAlchemy model definitions
- ✅ Zod schema validation
- ✅ TailwindCSS styled components

### Problem-Solving
AI assisted with:
- ✅ Debugging TypeScript errors
- ✅ Finding missing imports or type mismatches
- ✅ Fixing API integration issues
- ✅ Component composition and data flow
- ✅ Styling and responsive design

### Critical Review (Done by Human)
- ✅ Verified data validations happen at API boundary
- ✅ Confirmed type safety (no accidental `any` types)
- ✅ Tested features end-to-end before declaring complete
- ✅ Checked database schema for integrity constraints
- ✅ Ensured error handling is meaningful

### NOT Used For
- ❌ Architecture decisions (human-made)
- ❌ Code reviews and verification (human-done)
- ❌ Testing and integration (manual)

---

## Verification & Testing

### Manual Test Checklist

Created project successfully:
- ✅ `POST /api/projects` with valid data → creates in database
- ✅ `GET /api/projects` → returns all projects
- ✅ Created project visible in dashboard UI

Task management:
- ✅ Create task in project → appears in task list
- ✅ Update task status → changes in Kanban board columns
- ✅ Delete task → removed from database and UI

Data integrity:
- ✅ Invalid input rejected with error message
- ✅ Delete project → cascades delete to all tasks
- ✅ Duplicate IDs prevented by primary key

Type safety:
- ✅ `npm run check` → no TypeScript errors
- ✅ Form submission → TypeScript prevents invalid data
- ✅ API responses → type assertions ensure correct types
- ✅ Backend validation → checks required fields and constraints

---

## Known Limitations & Trade-offs

| Limitation | Why | Trade-off |
|-----------|-----|----------|
| No user authentication | Out of scope | All data is public |
| Single SQLite file | Simple, reproducible | No concurrent writes |
| No real-time sync | Adds complexity | Updates require refresh |
| No file attachments | Storage complexity | Tasks text-only |
| No advanced filtering | Focus on core | Limited query options |

---

## Running the Application

### Start Backend
```bash
cd Simple-Document-Maker
python server/app.py
# Runs on http://localhost:5000
```

### Start Frontend (separate terminal)
```bash
cd Simple-Document-Maker
npm run dev
# Runs on http://localhost:5174
```

### Test It Works
1. Open http://localhost:5174 in browser
2. Create a new project (+ button)
3. Create tasks in the project
4. View tasks in Kanban board
5. Drag tasks between status columns
6. Add comments to tasks

---

## Code Quality Principles

### What We Optimized For
1. **Readability**: Clear variable names, simple logic
2. **Correctness**: Type safety, validation, error handling
3. **Maintainability**: Consistent patterns, clear boundaries
4. **Completeness**: Full features, no half-done code

### What We Didn't Optimize For
1. Performance (simple queries, no caching layers)
2. UI polish (functional design, not beautiful)
3. Code cleverness (explicit > implicit always)

---

## File Locations Reference

| What | Where |
|------|-------|
| API endpoints | `server/app.py` |
| Database models | `server/models.py` |
| React components | `client/src/components/*.tsx` |
| Data schemas/types | `shared/schema.ts` |
| Custom hooks | `client/src/hooks/*.ts` |
| Page layouts | `client/src/pages/*.tsx` |
| **AI guidance** | **`claude.md`, `agents.md`** |
| Database file | `server/_projects.db` |

---

## Next Steps (If Extending)

1. Read `claude.md` for system architecture and patterns
2. Check `agents.md` for development principles
3. Look at existing similar features to understand patterns
4. Implement new feature following same structure
5. Verify TypeScript compilation with `npm run build`
6. Test manually in browser
7. Commit changes

---

## Summary

This project demonstrates:

1. **Clear Architecture**: Database → API → Frontend, with types enforced throughout
2. **Type Safety**: Shared schema prevents client/server mismatches
3. **Proper Validation**: Data validated at API boundary AND forms
4. **Simple Patterns**: Standard React, Flask, SQLAlchemy
5. **AI-Guided Development**: AI generated code, humans verified correctness
6. **Complete Features**: All features fully implemented, not half-done

**Success Metric**: System is easy to understand, verify, and extend without breaking existing features.

---

**Built with Python + Flask + React + TypeScript**
