import { useProjects } from "@/hooks/use-projects";
import { CreateProjectDialog } from "@/components/create-project-dialog";
import { Layout } from "@/components/layout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { ArrowRight, Clock, Folder, Search, BarChart3, CheckCircle2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useState, useMemo } from "react";

export default function Dashboard() {
  const { data: projects, isLoading, error } = useProjects();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "completed" | "archived">("all");

  const filteredProjects = useMemo(() => {
    if (!projects) return [];
    return projects.filter((project) => {
      const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "all" || project.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [projects, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    if (!projects) return { total: 0, active: 0, completed: 0 };
    return {
      total: projects.length,
      active: projects.filter(p => p.status === "active").length,
      completed: projects.filter(p => p.status === "completed").length,
    };
  }, [projects]);

  if (error) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[50vh] text-center">
          <h2 className="text-xl font-bold text-destructive mb-2">Something went wrong</h2>
          <p className="text-muted-foreground">{error.message}</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Demo Mode Banner */}
      {typeof window !== 'undefined' && window.location.hostname.includes('vercel.app') && (
        <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            <strong>Demo Mode:</strong> This is a frontend-only deployment. For full functionality with backend API, 
            <a href="https://github.com/Pari100/better_software" target="_blank" rel="noopener noreferrer" className="underline ml-1">
              clone the repository
            </a> and run locally.
          </p>
        </div>
      )}
      
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">Projects</h1>
          <p className="text-muted-foreground">Manage and track your ongoing work.</p>
        </div>
        <CreateProjectDialog />
      </div>

      {/* Statistics Cards */}
      {!isLoading && projects && projects.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 border-blue-200 dark:border-blue-800">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Projects</p>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.total}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-blue-600/30" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20 border-green-200 dark:border-green-800">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.active}</p>
                </div>
                <Folder className="w-8 h-8 text-green-600/30" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/30 dark:to-purple-900/20 border-purple-200 dark:border-purple-800">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Completed</p>
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.completed}</p>
                </div>
                <CheckCircle2 className="w-8 h-8 text-purple-600/30" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search and Filter */}
      {!isLoading && projects && projects.length > 0 && (
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search projects..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            {["all", "active", "completed", "archived"].map((status) => (
              <Button
                key={status}
                variant={statusFilter === status ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter(status as any)}
                className="capitalize"
              >
                {status}
              </Button>
            ))}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="h-[200px] border-border/50 bg-muted/20">
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[50vh] border-2 border-dashed border-border/50 rounded-2xl bg-muted/5">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <Folder className="w-8 h-8 text-muted-foreground/50" />
          </div>
          <h3 className="text-xl font-semibold mb-2">
            {projects?.length === 0 ? "No projects yet" : "No matching projects"}
          </h3>
          <p className="text-muted-foreground mb-6 max-w-sm text-center">
            {projects?.length === 0
              ? "Create your first project to get started with tracking tasks and managing your workflow."
              : "Try adjusting your search criteria or filters."}
          </p>
          {projects?.length === 0 && <CreateProjectDialog />}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <Link key={project.id} href={`/projects/${project.id}`}>
              <div className="group cursor-pointer h-full">
                <Card className="h-full flex flex-col hover:shadow-lg hover:border-primary/20 transition-all duration-300 group-hover:-translate-y-1 overflow-hidden">
                  {/* Color indicator */}
                  <div className={`h-1 bg-gradient-to-r from-blue-500 to-cyan-500`} />
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <CardTitle className="line-clamp-1 group-hover:text-primary transition-colors">
                        {project.name}
                      </CardTitle>
                      <Badge 
                        variant={project.status === "completed" ? "secondary" : "default"}
                        className="capitalize shrink-0"
                      >
                        {project.status}
                      </Badge>
                    </div>
                    {project.createdAt && (
                      <CardDescription className="flex items-center gap-1 text-xs">
                        <Clock className="w-3 h-3" />
                        Created {formatDistanceToNow(new Date(project.createdAt), { addSuffix: true })}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className="flex-1 pb-4">
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {project.description || "No description provided."}
                    </p>
                  </CardContent>
                  <CardFooter className="pt-0 border-t border-border/50 p-6 mt-auto">
                    <div className="w-full flex items-center justify-between text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
                      <span>View Details</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardFooter>
                </Card>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
}
