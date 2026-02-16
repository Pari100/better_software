# AI Guidance for Simple Document Maker

## Project Overview

This is a small, well-structured project management application built for an assessment. The goal is to demonstrate clean architecture, type safety, and AI-guided development - not to build a production-ready system.

**Philosophy**: Small, understandable system > large feature-rich system.

---

## System Architecture

### Three-Tier Structure

```
Database (SQLite + SQLAlchemy)
    ↓
API (Flask REST endpoints)
    ↓
Frontend (React + TypeScript)
```

Every feature must be complete across all three tiers before it's considered done.

### File Organization

```
server/
├── app.py          # ALL API endpoints (keep under 600 lines)
├── models.py       # SQLAlchemy ORM models
└── database.py     # Database initialization

client/src/
├── components/     # React UI components (each < 200 lines)
├── hooks/          # Custom React hooks for data fetching
├── pages/          # Page-level components
└── lib/            # Utilities

shared/
├── schema.ts       # TypeScript type definitions (source of truth)
└── routes.ts       # API route definitions with type helpers
```

---

## Type Safety Strategy

### Current Approach (Post-Zod Removal)

**Frontend**: TypeScript strict mode provides compile-time type safety
- All types defined in `shared/schema.ts`
- Components use these types for props and state
- React Query handles API responses with type assertions

**Backend**: Basic runtime validation
- Check required fields exist
- Validate field lengths and formats
- Return meaningful error messages
- SQLAlchemy enforces database constraints

**Trade-off**: We removed Zod to simplify the codebase. This means:
- ✅ Simpler code, fewer dependencies
- ✅ Easier to understand and maintain
- ⚠️ Less runtime validation on API boundary
- ⚠️ Must manually keep types in sync

### Type Definition Pattern

```typescript
// shared/schema.ts
export interface Task {
  id: number;
  projectId: number;
  title: string;
  status: "todo" | "in-progress" | "in-review" | "done";
  priority: "low" | "medium" | "high";
  // ... other fields
}

export interface CreateTaskRequest {
  projectId: number;
  title: string;
  status?: "todo" | "in-progress" | "in-review" | "done";
  priority?: "low" | "medium" | "high";
  // ... other fields
}
```

---

## Coding Standards

### Backend (Python + Flask)

**File Size Limits**:
- `server/app.py`: Keep under 600 lines
- If it grows larger, consider splitting into modules

**Endpoint Pattern**:
```python
@app.route('/api/resource', methods=['POST'])
def create_resource():
    data = request.json
    
    # 1. Validate required fields
    if not data.get('required_field'):
        return jsonify({'message': 'required_field is required', 'field': 'required_field'}), 400
    
    # 2. Create database record
    resource = Resource(
        field=data['required_field'],
        optional_field=data.get('optional_field')
    )
    
    # 3. Save to database
    db.session.add(resource)
    db.session.commit()
    
    # 4. Return JSON response
    return jsonify(resource.to_dict()), 201
```

**Error Handling**:
- Always return meaningful error messages
- Use appropriate HTTP status codes (400, 404, 500)
- Include field name in validation errors

**Database Operations**:
- Use SQLAlchemy ORM (no raw SQL)
- Always commit after modifications
- Use cascade deletes for relationships
- Define `to_dict()` method on all models

### Frontend (React + TypeScript)

**Component Size Limits**:
- Each component: Under 200 lines
- If larger, split into smaller components

**Component Pattern**:
```tsx
import { useQuery, useMutation } from '@tanstack/react-query';
import type { Task } from '@shared/schema';

export function TaskList({ projectId }: { projectId: number }) {
  // 1. Fetch data with React Query
  const { data: tasks, isLoading, error } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: async () => {
      const res = await fetch(`/api/projects/${projectId}/tasks`);
      if (!res.ok) throw new Error('Failed to fetch tasks');
      return res.json() as Promise<Task[]>;
    }
  });
  
  // 2. Handle loading and error states
  if (isLoading) return <Skeleton />;
  if (error) return <ErrorAlert message={error.message} />;
  
  // 3. Render UI
  return (
    <div>
      {tasks?.map(task => <TaskItem key={task.id} task={task} />)}
    </div>
  );
}
```

**TypeScript Rules**:
- No `any` types (use `unknown` if truly needed)
- Strict mode enabled
- Define interfaces for all props
- Use type imports: `import type { ... }`

**State Management**:
- Use React Query for server state
- Use useState for local UI state
- No global state management (Redux, Zustand, etc.)

---

## Constraints and Boundaries

### What's In Scope

✅ Project and task management
✅ CRUD operations for all entities
✅ Basic validation
✅ Error handling
✅ TypeScript type safety
✅ Responsive UI

### What's Out of Scope

❌ User authentication/authorization
❌ Real-time updates (WebSockets)
❌ File uploads/attachments
❌ Advanced search/filtering
❌ Performance optimization
❌ Production deployment
❌ Automated testing (nice to have, not required)

### Technical Constraints

**Database**:
- SQLite only (no PostgreSQL, MySQL)
- File-based (no server setup)
- Single writer (no concurrent write optimization)

**API**:
- REST only (no GraphQL)
- JSON only (no XML, protobuf)
- No pagination (small dataset assumed)
- No rate limiting

**Frontend**:
- No server-side rendering
- No code splitting (small bundle size)
- No offline support
- No PWA features

---

## Development Patterns

### Adding a New Feature

**Step 1: Define Types**
```typescript
// shared/schema.ts
export interface NewFeature {
  id: number;
  name: string;
  // ... fields
}

export interface CreateNewFeatureRequest {
  name: string;
  // ... fields
}
```

**Step 2: Create Database Model**
```python
# server/models.py
class NewFeature(db.Model):
    __tablename__ = 'new_features'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'createdAt': self.created_at.isoformat()
        }
```

**Step 3: Add API Endpoints**
```python
# server/app.py
@app.route('/api/new-features', methods=['GET'])
def list_new_features():
    features = NewFeature.query.all()
    return jsonify([f.to_dict() for f in features])

@app.route('/api/new-features', methods=['POST'])
def create_new_feature():
    data = request.json
    if not data.get('name'):
        return jsonify({'message': 'name is required'}), 400
    
    feature = NewFeature(name=data['name'])
    db.session.add(feature)
    db.session.commit()
    return jsonify(feature.to_dict()), 201
```

**Step 4: Create React Hook**
```typescript
// client/src/hooks/use-new-features.ts
export function useNewFeatures() {
  return useQuery({
    queryKey: ['new-features'],
    queryFn: async () => {
      const res = await fetch('/api/new-features');
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json() as Promise<NewFeature[]>;
    }
  });
}
```

**Step 5: Create UI Component**
```tsx
// client/src/components/new-feature-list.tsx
export function NewFeatureList() {
  const { data, isLoading } = useNewFeatures();
  
  if (isLoading) return <Skeleton />;
  
  return (
    <div>
      {data?.map(feature => (
        <div key={feature.id}>{feature.name}</div>
      ))}
    </div>
  );
}
```

**Step 6: Verify**
- Run `npm run check` (no TypeScript errors)
- Test in browser
- Check database with sqlite3

---

## Common Patterns

### Error Handling

**Backend**:
```python
@app.route('/api/resource/<int:id>', methods=['GET'])
def get_resource(id):
    resource = Resource.query.get_or_404(id)  # Auto 404
    return jsonify(resource.to_dict())
```

**Frontend**:
```tsx
const { data, error } = useQuery({
  queryKey: ['resource', id],
  queryFn: async () => {
    const res = await fetch(`/api/resource/${id}`);
    if (!res.ok) {
      if (res.status === 404) throw new Error('Resource not found');
      throw new Error('Failed to fetch resource');
    }
    return res.json();
  }
});

if (error) return <Alert variant="destructive">{error.message}</Alert>;
```

### Form Handling

```tsx
import { useForm } from 'react-hook-form';

function CreateForm() {
  const form = useForm<CreateTaskRequest>({
    defaultValues: {
      title: '',
      priority: 'medium',
      status: 'todo'
    }
  });
  
  const createMutation = useMutation({
    mutationFn: async (data: CreateTaskRequest) => {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to create');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task created');
    }
  });
  
  return (
    <form onSubmit={form.handleSubmit(data => createMutation.mutate(data))}>
      {/* form fields */}
    </form>
  );
}
```

### Database Relationships

```python
class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    
    # One-to-many relationship
    tasks = db.relationship('Task', backref='project', cascade='all, delete-orphan')

class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('projects.id'), nullable=False)
    title = db.Column(db.String(255), nullable=False)
```

---

## AI Usage Guidelines

### When to Use AI

✅ **Code Generation**:
- Boilerplate API endpoints
- React component templates
- TypeScript type definitions
- Database model definitions

✅ **Problem Solving**:
- Debugging TypeScript errors
- Finding missing imports
- Fixing API integration issues
- Styling and layout problems

✅ **Refactoring**:
- Splitting large components
- Extracting common patterns
- Improving code readability

### When NOT to Use AI

❌ **Architecture Decisions**:
- Choosing database schema
- Deciding API structure
- Selecting libraries
- Planning feature scope

❌ **Security-Critical Code**:
- Authentication logic
- Authorization checks
- Data validation rules
- SQL query construction

❌ **Breaking Changes**:
- Changing API contracts
- Modifying database schema
- Updating shared types
- Removing features

### AI Review Checklist

Before accepting AI-generated code:

- [ ] TypeScript compiles with no errors (`npm run check`)
- [ ] Code follows existing patterns
- [ ] Error handling is present
- [ ] Database operations use transactions
- [ ] API endpoints return proper status codes
- [ ] Components are under 200 lines
- [ ] No `any` types introduced
- [ ] Tested manually in browser

---

## Debugging Guide

### TypeScript Errors

**Error**: "Property 'x' does not exist on type 'Y'"
- Check `shared/schema.ts` for type definition
- Ensure backend `to_dict()` returns all fields
- Verify field names match (camelCase vs snake_case)

**Error**: "Type 'X' is not assignable to type 'Y'"
- Check if types in `shared/schema.ts` match API response
- Use type assertion if you're certain: `data as Task`
- Add missing fields to interface

### API Errors

**Error**: 404 Not Found
- Check route definition in `server/app.py`
- Verify URL matches frontend fetch call
- Check if resource exists in database

**Error**: 400 Bad Request
- Check validation logic in endpoint
- Verify request body matches expected format
- Look at Flask console for error details

**Error**: 500 Internal Server Error
- Check Flask console for stack trace
- Look for database errors
- Verify all required fields are present

### Database Issues

**Error**: "No such table"
- Run `python server/app.py` to initialize database
- Check if `init_db()` is called on startup

**Error**: "Foreign key constraint failed"
- Verify parent record exists before creating child
- Check cascade delete settings

---

## Testing Strategy

### Manual Testing Checklist

For each feature:

1. **Happy Path**:
   - [ ] Create resource successfully
   - [ ] Read resource displays correctly
   - [ ] Update resource saves changes
   - [ ] Delete resource removes from UI and DB

2. **Error Cases**:
   - [ ] Empty required fields show error
   - [ ] Invalid data rejected with message
   - [ ] Non-existent resource returns 404
   - [ ] Network errors handled gracefully

3. **Type Safety**:
   - [ ] `npm run check` passes
   - [ ] No TypeScript errors in IDE
   - [ ] API responses match type definitions

4. **Database Integrity**:
   - [ ] Check database with: `sqlite3 server/_projects.db "SELECT * FROM table;"`
   - [ ] Verify cascade deletes work
   - [ ] Confirm no orphaned records

### Automated Testing (Optional)

If adding tests:

**Backend**:
```python
# tests/test_api.py
def test_create_project():
    response = client.post('/api/projects', json={'name': 'Test'})
    assert response.status_code == 201
    assert response.json['name'] == 'Test'
```

**Frontend**:
```typescript
// tests/TaskList.test.tsx
test('renders tasks', async () => {
  render(<TaskList projectId={1} />);
  await waitFor(() => {
    expect(screen.getByText('Task 1')).toBeInTheDocument();
  });
});
```

---

## Performance Considerations

### What We DON'T Optimize

- Database query performance (small dataset)
- Bundle size (already small)
- Render performance (simple UI)
- Network requests (no caching beyond React Query)

### What We DO Care About

- Code readability
- Type safety
- Error handling
- Data integrity

**Rationale**: This is an assessment project, not production. Premature optimization would obscure the architecture.

---

## Extension Points

If you need to extend beyond assessment scope:

### Adding Authentication

1. Add User model to `server/models.py`
2. Add login/logout endpoints
3. Add session management (Flask-Login)
4. Add auth middleware to protect routes
5. Add login UI component
6. Store user token in localStorage

### Adding Real-time Updates

1. Add Flask-SocketIO to backend
2. Emit events on data changes
3. Add WebSocket connection in frontend
4. Listen for events and update React Query cache

### Adding File Uploads

1. Add file storage directory
2. Add upload endpoint with file handling
3. Add file reference to database model
4. Add file upload component
5. Add file download endpoint

---

## Summary

This project prioritizes:

1. **Clarity** over cleverness
2. **Simplicity** over features
3. **Correctness** over performance
4. **Maintainability** over optimization

When in doubt, choose the simpler, more readable solution.
