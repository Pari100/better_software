import { useProject, useUpdateProject, useDeleteProject } from "@/hooks/use-projects";
import { useCreateTask } from "@/hooks/use-tasks";
import { Layout } from "@/components/layout";
import { TaskItem } from "@/components/task-item";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  ArrowLeft, 
  Calendar, 
  MoreVertical, 
  Plus, 
  Trash2, 
  Archive,
  CheckCircle2 
} from "lucide-react";
import { useRoute, useLocation, Link } from "wouter";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { z } from "zod";
import { insertTaskSchema } from "@shared/schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";

const taskFormSchema = insertTaskSchema.pick({ title: true });

export default function ProjectDetails() {
  const [, params] = useRoute("/projects/:id");
  const [, setLocation] = useLocation();
  const id = parseInt(params?.id || "0");
  
  const { data: project, isLoading, error } = useProject(id);
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();
  const createTask = useCreateTask();

  const form = useForm<z.infer<typeof taskFormSchema>>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: { title: "" },
  });

  const onSubmitTask = (data: z.infer<typeof taskFormSchema>) => {
    if (!project) return;
    createTask.mutate(
      { projectId: project.id, data },
      {
        onSuccess: () => form.reset(),
      }
    );
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this project?")) {
      deleteProject.mutate(id, {
        onSuccess: () => setLocation("/"),
      });
    }
  };

  const handleStatusChange = (status: "active" | "completed" | "archived") => {
    updateProject.mutate({ id, data: { status } });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-8 animate-pulse">
          <div className="h-8 w-1/3 bg-muted rounded-lg" />
          <div className="h-32 w-full bg-muted rounded-xl" />
          <div className="space-y-4">
            <div className="h-12 w-full bg-muted rounded-xl" />
            <div className="h-12 w-full bg-muted rounded-xl" />
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !project) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[50vh]">
          <h2 className="text-xl font-bold mb-4">Project not found</h2>
          <Link href="/">
            <Button>Return Home</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const completedTasks = project.tasks.filter(t => t.isCompleted).length;
  const totalTasks = project.tasks.length;
  const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Navigation */}
        <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Projects
        </Link>

        {/* Project Header */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
                {project.name}
              </h1>
              <Badge variant={project.status === "active" ? "default" : "secondary"}>
                {project.status}
              </Badge>
            </div>
            {project.createdAt && (
              <div className="flex items-center text-sm text-muted-foreground">
                <Calendar className="w-4 h-4 mr-2" />
                Created {format(new Date(project.createdAt), "MMMM d, yyyy")}
              </div>
            )}
            <p className="text-lg text-muted-foreground mt-4 leading-relaxed max-w-2xl">
              {project.description || "No description provided."}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleStatusChange("active")}>
                  Set Active
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStatusChange("completed")}>
                  Set Completed
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStatusChange("archived")}>
                  Archive
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                  Delete Project
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Progress Section */}
        <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Progress</span>
            <span className="text-sm text-muted-foreground">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-primary" />
              {totalTasks} Tasks Total
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              {completedTasks} Completed
            </div>
          </div>
        </div>

        <Separator />

        {/* Tasks Section */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold">Tasks</h2>
          
          {/* Add Task Input */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmitTask)} className="flex gap-3">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormControl>
                      <Input 
                        placeholder="Add a new task..." 
                        className="h-12 text-base px-4 bg-background shadow-sm hover:border-primary/50 focus:border-primary transition-colors"
                        disabled={createTask.isPending}
                        autoComplete="off"
                        {...field} 
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <Button 
                type="submit" 
                size="lg" 
                disabled={createTask.isPending || !form.formState.isValid}
                className="h-12 px-6 shadow-lg shadow-primary/20"
              >
                <Plus className="w-5 h-5" />
              </Button>
            </form>
          </Form>

          {/* Task List */}
          <div className="space-y-3">
            {project.tasks.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-border/50 rounded-xl bg-muted/5">
                <CheckCircle2 className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground font-medium">No tasks yet</p>
                <p className="text-sm text-muted-foreground/80">Add your first task above to get started.</p>
              </div>
            ) : (
              project.tasks
                .sort((a, b) => {
                  if (a.isCompleted === b.isCompleted) return 0;
                  return a.isCompleted ? 1 : -1;
                })
                .map((task) => (
                  <TaskItem key={task.id} task={task} />
                ))
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
