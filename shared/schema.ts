// Simple TypeScript type definitions (no Zod)

// Project Types
export interface Project {
  id: number;
  name: string;
  description?: string;
  status: "active" | "completed" | "archived";
  color: string;
  icon: string;
  createdAt: string;
}

export interface CreateProjectRequest {
  name: string;
  description?: string;
  status?: "active" | "completed" | "archived";
  color?: string;
  icon?: string;
}

export type UpdateProjectRequest = Partial<CreateProjectRequest>;
export type ProjectResponse = Project;

// Task Types
export interface Task {
  id: number;
  projectId: number;
  title: string;
  isCompleted: boolean;
  priority: "low" | "medium" | "high";
  dueDate?: string;
  status: "todo" | "in-progress" | "in-review" | "done";
  createdAt: string;
}

export interface CreateTaskRequest {
  projectId: number;
  title: string;
  isCompleted?: boolean;
  priority?: "low" | "medium" | "high";
  dueDate?: string;
  status?: "todo" | "in-progress" | "in-review" | "done";
}

export type UpdateTaskRequest = Partial<CreateTaskRequest>;
export type TaskResponse = Task;

export interface ProjectWithTasks extends Project {
  tasks: Task[];
}

// Comment Types
export interface TaskComment {
  id: number;
  taskId: number;
  userName: string;
  content: string;
  createdAt: string;
}

export type CreateTaskCommentRequest = Omit<TaskComment, "id" | "createdAt">;

// Dependency Types
export interface TaskDependency {
  id: number;
  taskId: number;
  dependsOnId: number;
  createdAt: string;
}

export type CreateTaskDependencyRequest = Omit<TaskDependency, "id" | "createdAt">;

// Template Types
export interface TaskTemplate {
  id: number;
  projectId: number;
  name: string;
  description?: string;
  templateTasks: Array<{
    title: string;
    priority?: "low" | "medium" | "high";
  }>;
  createdAt: string;
}

export type CreateTaskTemplateRequest = Omit<TaskTemplate, "id" | "createdAt">;

// Notification Types
export interface Notification {
  id: number;
  userName: string;
  taskId?: number;
  projectId?: number;
  type: "info" | "warning" | "error" | "success";
  message: string;
  isRead: boolean;
  createdAt: string;
}

export type CreateNotificationRequest = Omit<Notification, "id" | "createdAt">;