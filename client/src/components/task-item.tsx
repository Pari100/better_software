import { Task } from "@shared/schema";
import { useUpdateTask, useDeleteTask } from "@/hooks/use-tasks";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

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
      <div className="flex items-center gap-4 flex-1">
        <Checkbox 
          checked={task.isCompleted} 
          onCheckedChange={toggleComplete}
          className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
        />
        <span className={cn(
          "text-sm font-medium transition-all duration-200",
          task.isCompleted ? "text-muted-foreground line-through" : "text-foreground"
        )}>
          {task.title}
        </span>
      </div>

      <div className={cn(
        "flex items-center transition-opacity duration-200",
        isHovered ? "opacity-100" : "opacity-0 md:opacity-0" // Hide on mobile by default unless specialized mobile interactions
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
      
      {/* Mobile delete button always visible if needed, or stick to hover for desktop-first */}
      <Button 
        variant="ghost" 
        size="icon" 
        className="h-8 w-8 md:hidden text-muted-foreground hover:text-destructive"
        onClick={handleDelete}
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}
