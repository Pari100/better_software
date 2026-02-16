import type { 
  Project, 
  Task, 
  ProjectWithTasks, 
  CreateProjectRequest, 
  CreateTaskRequest,
  UpdateProjectRequest,
  UpdateTaskRequest
} from './schema';

export type { CreateProjectRequest, UpdateProjectRequest, CreateTaskRequest, UpdateTaskRequest };

// Simple type guards for runtime validation
export const errorSchemas = {
  validation: (data: any): data is { message: string; field?: string } => 
    typeof data === 'object' && typeof data.message === 'string',
  notFound: (data: any): data is { message: string } => 
    typeof data === 'object' && typeof data.message === 'string',
  internal: (data: any): data is { message: string } => 
    typeof data === 'object' && typeof data.message === 'string',
};

// Simple identity function for type assertion
const identity = <T>(data: any): T => data;

export const api = {
  projects: {
    list: {
      method: 'GET' as const,
      path: '/api/projects' as const,
      responses: {
        200: { parse: (data: any) => data as Project[] },
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/projects/:id' as const,
      responses: {
        200: { parse: (data: any) => data as ProjectWithTasks },
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/projects' as const,
      input: {} as CreateProjectRequest,
      responses: {
        201: { parse: (data: any) => data as Project },
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/projects/:id' as const,
      input: {} as Partial<CreateProjectRequest>,
      responses: {
        200: { parse: (data: any) => data as Project },
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/projects/:id' as const,
      responses: {
        204: { parse: (data: any) => undefined as void },
        404: errorSchemas.notFound,
      },
    },
  },
  tasks: {
    create: {
      method: 'POST' as const,
      path: '/api/projects/:projectId/tasks' as const,
      input: {} as Omit<CreateTaskRequest, 'projectId'>,
      responses: {
        201: { parse: (data: any) => data as Task },
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/tasks/:id' as const,
      input: {} as Partial<Omit<CreateTaskRequest, 'projectId'>>,
      responses: {
        200: { parse: (data: any) => data as Task },
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/tasks/:id' as const,
      responses: {
        204: { parse: (data: any) => undefined as void },
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
