import { Task } from "@shared/schema";
import { useUpdateTask, useDeleteTask } from "@/hooks/use-tasks";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Trash2, Calendar } from "lucide-react";
import { PriorityBadge } from "@/components/priority-badge";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { formatDistanceToNow } from "date-fns";

interface TaskItemProps {
  task: Task;
}

export function TaskItem({ task }: TaskItemProps) {
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const [isHovered, setIsHovered] = useState(false);

  const toggleComplete = (checked: boolean) => {
    updateTask.mutate({
      id: task.id,
      data: { isCompleted: checked }
    });
  };

  const handleDelete = () => {
    deleteTask.mutate({ id: task.id, projectId: task.projectId });
  };

  return (
    <div 
      className={cn(
        "group flex items-center justify-between p-4 rounded-xl border bg-card transition-all duration-200",
        task.isCompleted ? "border-transparent bg-muted/50" : "border-border hover:border-primary/20 hover:shadow-sm"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <Checkbox 
          checked={task.isCompleted} 
          onCheckedChange={toggleComplete}
          className="data-[state=checked]:bg-primary data-[state=checked]:border-primary shrink-0"
        />
        <div className="flex flex-col gap-1.5 flex-1 min-w-0">
          <span className={cn(
            "text-sm font-medium transition-all duration-200 break-words",
            task.isCompleted ? "text-muted-foreground line-through" : "text-foreground"
          )}>
            {task.title}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {task.priority && task.priority !== 'medium' && (
              <PriorityBadge priority={task.priority as "low" | "medium" | "high"} />
            )}
            {task.dueDate && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="w-3 h-3" />
                {formatDistanceToNow(new Date(task.dueDate), { addSuffix: true })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={cn(
        "flex items-center gap-2 transition-opacity duration-200 shrink-0 ml-2",
        isHovered ? "opacity-100" : "opacity-0 md:opacity-0"
      )}>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          onClick={handleDelete}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
