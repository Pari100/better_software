import React, { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Plus, Trash2, Copy } from "lucide-react";

interface Template {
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

interface TaskTemplatesProps {
  projectId: number;
  onTemplateApplied?: () => void;
}

export function TaskTemplates({ projectId, onTemplateApplied }: TaskTemplatesProps) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  useEffect(() => {
    fetchTemplates();
  }, [projectId]);

  const fetchTemplates = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/projects/${projectId}/templates`);
      if (response.ok) {
        const data = await response.json();
        setTemplates(data);
      }
    } catch (error) {
      console.error("Failed to fetch templates:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!name.trim()) {
      setError("Template name is required");
      return;
    }

    try {
      const response = await fetch(`/api/projects/${projectId}/templates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || undefined,
          templateTasks: [],
        }),
      });

      if (response.ok) {
        setName("");
        setDescription("");
        await fetchTemplates();
      } else {
        const data = await response.json();
        setError(data.error || "Failed to create template");
      }
    } catch (error) {
      console.error("Failed to create template:", error);
      setError("Failed to create template");
    }
  };

  const applyTemplate = async (template: Template) => {
    try {
      const response = await fetch(`/api/templates/${template.id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId }),
      });

      if (response.ok) {
        onTemplateApplied?.();
        setSelectedTemplate(null);
      }
    } catch (error) {
      console.error("Failed to apply template:", error);
    }
  };

  const deleteTemplate = async (templateId: number) => {
    try {
      const response = await fetch(`/api/templates/${templateId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchTemplates();
        setSelectedTemplate(null);
      }
    } catch (error) {
      console.error("Failed to delete template:", error);
    }
  };

  return (
    <Dialog open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Copy className="w-4 h-4 mr-2" />
          Templates
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Task Templates</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          {/* Create Template Form */}
          <form onSubmit={handleCreateTemplate} className="space-y-4 border-b pb-6">
            <h3 className="font-semibold">Create New Template</h3>
            <Input
              placeholder="Template name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isLoading}
            />
            <Textarea
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isLoading}
              className="resize-none min-h-[80px]"
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button type="submit" disabled={isLoading || !name.trim()}>
              Create Template
            </Button>
          </form>

          {/* Templates List */}
          <div>
            <h3 className="font-semibold mb-4">Available Templates</h3>
            {templates.length === 0 ? (
              <p className="text-sm text-muted-foreground">No templates yet</p>
            ) : (
              <div className="space-y-2">
                {templates.map((template) => (
                  <div
                    key={template.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-sm">{template.name}</p>
                      {template.description && (
                        <p className="text-xs text-muted-foreground">
                          {template.description}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => applyTemplate(template)}
                      >
                        Apply
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => deleteTemplate(template.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
