import { useProjects } from "@/hooks/use-projects";
import { CreateProjectDialog } from "@/components/create-project-dialog";
import { Layout } from "@/components/layout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { ArrowRight, Clock, Folder } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { data: projects, isLoading, error } = useProjects();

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
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">Projects</h1>
          <p className="text-muted-foreground">Manage and track your ongoing work.</p>
        </div>
        <CreateProjectDialog />
      </div>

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
      ) : projects?.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[50vh] border-2 border-dashed border-border/50 rounded-2xl bg-muted/5">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <Folder className="w-8 h-8 text-muted-foreground/50" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No projects yet</h3>
          <p className="text-muted-foreground mb-6 max-w-sm text-center">
            Create your first project to get started with tracking tasks and managing your workflow.
          </p>
          <CreateProjectDialog />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects?.map((project) => (
            <Link key={project.id} href={`/projects/${project.id}`}>
              <div className="group cursor-pointer h-full">
                <Card className="h-full flex flex-col hover:shadow-lg hover:border-primary/20 transition-all duration-300 group-hover:-translate-y-1">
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
