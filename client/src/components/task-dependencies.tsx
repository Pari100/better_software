import React, { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Plus, Link2, Trash2 } from "lucide-react";

interface Dependency {
  id: number;
  taskId: number;
  dependsOnId: number;
  createdAt: string;
}

interface TaskDependenciesProps {
  taskId: number;
  projectId: number;
  onlyShowDependencies?: boolean;
}

export function TaskDependencies({
  taskId,
  projectId,
  onlyShowDependencies = false,
}: TaskDependenciesProps) {
  const [dependencies, setDependencies] = useState<Dependency[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [allTasks, setAllTasks] = useState<any[]>([]);
  const [selectedDependency, setSelectedDependency] = useState<string>("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    fetchDependencies();
    if (!onlyShowDependencies) {
      fetchAllTasks();
    }
  }, [taskId, projectId]);

  const fetchDependencies = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/tasks/${taskId}/dependencies`);
      if (response.ok) {
        const data = await response.json();
        setDependencies(data);
      }
    } catch (error) {
      console.error("Failed to fetch dependencies:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAllTasks = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}`);
      if (response.ok) {
        const project = await response.json();
        const filteredTasks = project.tasks.filter((t: any) => t.id !== taskId);
        setAllTasks(filteredTasks);
      }
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    }
  };

  const handleAddDependency = async () => {
    if (!selectedDependency) return;

    try {
      setIsLoading(true);
      const response = await fetch(`/api/tasks/${taskId}/dependencies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dependsOnId: parseInt(selectedDependency) }),
      });

      if (response.ok) {
        const data = await response.json();
        setDependencies([...dependencies, data]);
        setSelectedDependency("");
      }
    } catch (error) {
      console.error("Failed to add dependency:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveDependency = async (dependencyId: number) => {
    try {
      setIsLoading(true);
      // API endpoint for delete dependency needs to be implemented
      setDependencies(dependencies.filter((d) => d.id !== dependencyId));
    } catch (error) {
      console.error("Failed to remove dependency:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (onlyShowDependencies) {
    return (
      <div className="space-y-2 p-4 border rounded-lg">
        <h4 className="font-medium flex items-center gap-2">
          <Link2 className="w-4 h-4" />
          Dependencies
        </h4>
        
        {dependencies.length === 0 ? (
          <p className="text-sm text-gray-500">No dependencies</p>
        ) : (
          <div className="space-y-1">
            {dependencies.map((dep) => (
              <div key={dep.id} className="text-sm p-2 bg-gray-50 rounded flex items-center justify-between">
                <span>
                  Depends on task #{dep.dependsOnId}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveDependency(dep.id)}
                  className="h-6 w-6 p-0"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Link2 className="w-4 h-4 mr-2" />
          Dependencies
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Task Dependencies</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-sm mb-2">Current dependencies:</h4>
            {dependencies.length === 0 ? (
              <p className="text-sm text-gray-500">No dependencies yet</p>
            ) : (
              <div className="space-y-1">
                {dependencies.map((dep) => (
                  <div
                    key={dep.id}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm"
                  >
                    <span>Depends on task #{dep.dependsOnId}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveDependency(dep.id)}
                      className="h-6 w-6 p-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="text-sm font-medium block mb-2">Add dependency:</label>
            <div className="flex gap-2">
              <Select value={selectedDependency} onValueChange={setSelectedDependency}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select a task..." />
                </SelectTrigger>
                <SelectContent>
                  {allTasks.map((task) => (
                    <SelectItem key={task.id} value={task.id.toString()}>
                      {task.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                onClick={handleAddDependency}
                disabled={isLoading || !selectedDependency}
                size="sm"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
