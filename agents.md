# AI Agent Interaction Principles

## Purpose

This document defines how AI agents should interact with this codebase, what decisions they can make autonomously, and what requires human review.

---

## Core Principles

### 1. AI as Code Generator, Human as Architect

**AI Role**:
- Generate boilerplate code
- Implement well-defined features
- Debug syntax and type errors
- Suggest improvements

**Human Role**:
- Make architectural decisions
- Define feature requirements
- Review generated code
- Verify correctness

### 2. Explicit Over Implicit

AI should:
- Write explicit, verbose code over clever shortcuts
- Add comments explaining non-obvious logic
- Use clear variable names
- Avoid complex abstractions

### 3. Safety First

AI must:
- Never skip validation
- Always handle errors
- Use TypeScript strict mode
- Follow existing patterns

---

## When to Use AI

### ✅ Autonomous AI Tasks

AI can work independently on:

**Code Generation**:
- Creating new API endpoints following existing patterns
- Generating React components with proper types
- Writing database models with relationships
- Creating TypeScript interfaces

**Bug Fixes**:
- Fixing TypeScript compilation errors
- Resolving import/export issues
- Correcting syntax errors
- Fixing type mismatches

**Refactoring**:
- Splitting large components (>200 lines)
- Extracting repeated code into functions
- Improving code readability
- Adding missing error handling

**Documentation**:
- Adding code comments
- Writing function documentation
- Updating README sections
- Creating usage examples

### ⚠️ Supervised AI Tasks

AI can assist but requires human review:

**Feature Implementation**:
- Adding new database tables
- Creating new API routes
- Building new UI components
- Modifying shared types

**Data Validation**:
- Adding validation rules
- Changing validation logic
- Updating error messages
- Modifying constraints

**State Management**:
- Adding React Query hooks
- Modifying cache invalidation
- Changing data flow
- Updating API calls

### ❌ Human-Only Tasks

AI should NOT make decisions about:

**Architecture**:
- Choosing libraries or frameworks
- Deciding database schema
- Planning API structure
- Selecting design patterns

**Security**:
- Authentication mechanisms
- Authorization rules
- Data access controls
- Sensitive data handling

**Breaking Changes**:
- Changing API contracts
- Modifying database schema
- Updating shared type definitions
- Removing existing features

**Scope Decisions**:
- Adding major features
- Removing functionality
- Changing project goals
- Altering requirements

---

## AI Coding Standards

### Backend (Python + Flask)

**Endpoint Template**:
```python
@app.route('/api/resource', methods=['POST'])
def create_resource():
    """Create a new resource.
    
    Expected JSON body:
    {
        "name": "string (required)",
        "description": "string (optional)"
    }
    
    Returns:
        201: Resource created successfully
        400: Validation error
    """
    data = request.json
    
    # Validate required fields
    if not data.get('name'):
        return jsonify({
            'message': 'name is required',
            'field': 'name'
        }), 400
    
    # Validate field constraints
    if len(data['name']) > 255:
        return jsonify({
            'message': 'name must be less than 255 characters',
            'field': 'name'
        }), 400
    
    try:
        # Create database record
        resource = Resource(
            name=data['name'],
            description=data.get('description')
        )
        
        db.session.add(resource)
        db.session.commit()
        
        return jsonify(resource.to_dict()), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'message': f'Failed to create resource: {str(e)}'
        }), 500
```

**Required Elements**:
- Docstring explaining endpoint
- Input validation
- Error handling with try/catch
- Proper HTTP status codes
- Meaningful error messages
- Database rollback on error

### Frontend (React + TypeScript)

**Component Template**:
```tsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Resource, CreateResourceRequest } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface ResourceListProps {
  /** Optional filter for resources */
  filter?: string;
}

/**
 * Displays a list of resources with create/update/delete actions.
 */
export function ResourceList({ filter }: ResourceListProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch resources
  const { data: resources, isLoading, error } = useQuery({
    queryKey: ['resources', filter],
    queryFn: async () => {
      const url = filter 
        ? `/api/resources?filter=${filter}` 
        : '/api/resources';
      const res = await fetch(url);
      
      if (!res.ok) {
        throw new Error('Failed to fetch resources');
      }
      
      return res.json() as Promise<Resource[]>;
    }
  });
  
  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: CreateResourceRequest) => {
      const res = await fetch('/api/resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create resource');
      }
      
      return res.json() as Promise<Resource>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      toast({ title: 'Resource created successfully' });
    },
    onError: (error: Error) => {
      toast({ 
        title: 'Failed to create resource',
        description: error.message,
        variant: 'destructive'
      });
    }
  });
  
  // Handle loading state
  if (isLoading) {
    return <div>Loading...</div>;
  }
  
  // Handle error state
  if (error) {
    return (
      <div className="text-destructive">
        Error: {error.message}
      </div>
    );
  }
  
  // Render list
  return (
    <div>
      {resources?.map(resource => (
        <div key={resource.id}>
          {resource.name}
        </div>
      ))}
    </div>
  );
}
```

**Required Elements**:
- TypeScript interface for props
- JSDoc comment explaining component
- Proper error handling
- Loading states
- Type assertions for API responses
- Toast notifications for user feedback
- Query invalidation after mutations

---

## AI Review Checklist

Before submitting AI-generated code, verify:

### Type Safety
- [ ] `npm run check` passes with no errors
- [ ] No `any` types used
- [ ] All props have interfaces
- [ ] API responses have type assertions

### Code Quality
- [ ] Functions are under 50 lines
- [ ] Components are under 200 lines
- [ ] Variable names are descriptive
- [ ] Complex logic has comments

### Error Handling
- [ ] All API calls have error handling
- [ ] User-facing errors show toast/alert
- [ ] Database operations have try/catch
- [ ] Proper HTTP status codes used

### Patterns
- [ ] Follows existing code patterns
- [ ] Uses established utilities
- [ ] Matches naming conventions
- [ ] Consistent with project style

### Testing
- [ ] Manually tested in browser
- [ ] Tested error cases
- [ ] Verified database changes
- [ ] Checked TypeScript compilation

---

## Common AI Mistakes to Avoid

### 1. Over-Engineering

❌ **Bad**:
```typescript
// Creating unnecessary abstractions
class ResourceService {
  private apiClient: ApiClient;
  private cache: CacheManager;
  
  async getResources(): Promise<Resource[]> {
    return this.cache.getOrFetch('resources', () => 
      this.apiClient.get('/api/resources')
    );
  }
}
```

✅ **Good**:
```typescript
// Simple, direct approach
export function useResources() {
  return useQuery({
    queryKey: ['resources'],
    queryFn: async () => {
      const res = await fetch('/api/resources');
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json() as Promise<Resource[]>;
    }
  });
}
```

### 2. Ignoring Existing Patterns

❌ **Bad**:
```python
# Using different error format
@app.route('/api/resource', methods=['POST'])
def create_resource():
    if not valid:
        return {'error': True, 'msg': 'Invalid'}, 400  # Wrong format
```

✅ **Good**:
```python
# Following existing error format
@app.route('/api/resource', methods=['POST'])
def create_resource():
    if not valid:
        return jsonify({'message': 'Invalid', 'field': 'name'}), 400
```

### 3. Missing Error Handling

❌ **Bad**:
```typescript
// No error handling
const createTask = async (data: CreateTaskRequest) => {
  const res = await fetch('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(data)
  });
  return res.json();
};
```

✅ **Good**:
```typescript
// Proper error handling
const createTask = async (data: CreateTaskRequest) => {
  const res = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || 'Failed to create task');
  }
  
  return res.json() as Promise<Task>;
};
```

### 4. Using `any` Types

❌ **Bad**:
```typescript
// Lazy typing
const handleSubmit = (data: any) => {
  createTask(data);
};
```

✅ **Good**:
```typescript
// Proper typing
const handleSubmit = (data: CreateTaskRequest) => {
  createTask(data);
};
```

---

## Prompting Guidelines

### Effective AI Prompts

**Good Prompt Structure**:
```
Context: [What you're working on]
Goal: [What you want to achieve]
Constraints: [Limitations or requirements]
Pattern: [Reference to existing code]

Example:
"Create a new API endpoint for task comments.
- Follow the pattern in server/app.py for other endpoints
- Validate that comment content is not empty
- Return 404 if task doesn't exist
- Use the TaskComment model from models.py"
```

**Ineffective Prompts**:
- "Make it better" (too vague)
- "Add all the features" (no constraints)
- "Fix the bug" (no context)
- "Optimize everything" (wrong priority)

### Iterative Refinement

1. **First Pass**: Generate basic implementation
2. **Review**: Check against patterns and standards
3. **Refine**: Ask AI to fix specific issues
4. **Verify**: Test manually and check types

---

## AI Limitations

### What AI Can't Do Well

**Complex Architecture**:
- AI may suggest over-engineered solutions
- Human should define overall structure
- AI implements within that structure

**Context-Aware Decisions**:
- AI doesn't know project history
- AI can't assess business requirements
- Human provides context and constraints

**Security Considerations**:
- AI may miss security implications
- Human must review auth/validation logic
- Never trust AI for security-critical code

**Performance Trade-offs**:
- AI may optimize prematurely
- Human decides what matters
- Readability > performance for this project

---

## Collaboration Workflow

### Ideal Human-AI Workflow

1. **Human**: Define feature requirements
2. **AI**: Generate initial implementation
3. **Human**: Review for correctness and patterns
4. **AI**: Refine based on feedback
5. **Human**: Test manually
6. **AI**: Fix any issues found
7. **Human**: Final review and commit

### Red Flags

Stop and review if AI:
- Suggests adding new dependencies
- Proposes changing database schema
- Wants to refactor large portions of code
- Introduces complex abstractions
- Changes API contracts
- Removes existing functionality

---

## Documentation Standards

### Code Comments

**When to Comment**:
- Non-obvious business logic
- Complex algorithms
- Workarounds for bugs
- Important constraints

**When NOT to Comment**:
- Obvious code (don't state what code does)
- Redundant information
- Outdated information

**Good Comment**:
```python
# Cascade delete ensures tasks are removed when project is deleted
# This prevents orphaned tasks in the database
tasks = db.relationship('Task', cascade='all, delete-orphan')
```

**Bad Comment**:
```python
# This is a relationship
tasks = db.relationship('Task')
```

### Function Documentation

**Backend**:
```python
def create_task(project_id: int, data: dict) -> tuple:
    """Create a new task in the specified project.
    
    Args:
        project_id: ID of the parent project
        data: Task data including title, priority, status
        
    Returns:
        Tuple of (response_dict, status_code)
        
    Raises:
        404: If project doesn't exist
        400: If validation fails
    """
```

**Frontend**:
```typescript
/**
 * Custom hook for managing tasks in a project.
 * 
 * @param projectId - ID of the project to fetch tasks for
 * @returns Query result with tasks array, loading state, and error
 * 
 * @example
 * const { data: tasks, isLoading } = useTasks(projectId);
 */
export function useTasks(projectId: number) {
  // ...
}
```

---

## Summary

**AI Strengths**:
- Code generation
- Pattern following
- Syntax fixing
- Boilerplate creation

**Human Strengths**:
- Architecture decisions
- Security review
- Business logic
- Quality assurance

**Best Results**: AI generates, human reviews and guides.

**Remember**: AI is a tool, not a replacement for human judgment. Always review, test, and verify AI-generated code before committing.
