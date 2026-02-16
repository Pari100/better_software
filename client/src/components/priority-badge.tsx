import { Badge } from "@/components/ui/badge";
import { AlertCircle, Zap } from "lucide-react";

export function PriorityBadge({ priority }: { priority: "low" | "medium" | "high" }) {
  const variants = {
    low: { style: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300", label: "Low" },
    medium: { style: "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300", label: "Medium" },
    high: { style: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300", label: "High" },
  };

  const variant = variants[priority];

  return (
    <Badge className={`${variant.style} border-0 gap-1`}>
      {priority === "high" && <AlertCircle className="w-3 h-3" />}
      {priority === "low" && <Zap className="w-3 h-3 rotate-180" />}
      {variant.label}
    </Badge>
  );
}
