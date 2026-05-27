import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ProblemStatus, ProblemPriority, ProblemType } from "@workspace/api-client-react";

export function StatusBadge({ status, className }: { status: ProblemStatus; className?: string }) {
  const config = {
    open: { label: "Open", class: "bg-amber-100 text-amber-800 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800" },
    in_progress: { label: "In Progress", class: "bg-blue-100 text-blue-800 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800" },
    resolved: { label: "Resolved", class: "bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800" },
  };

  const { label, class: colorClass } = config[status];

  return (
    <Badge variant="outline" className={cn("font-medium", colorClass, className)}>
      {label}
    </Badge>
  );
}

export function PriorityBadge({ priority, className }: { priority: ProblemPriority; className?: string }) {
  const config = {
    high: { label: "High", class: "bg-red-100 text-red-800 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800" },
    medium: { label: "Medium", class: "bg-orange-100 text-orange-800 hover:bg-orange-100 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200 dark:border-orange-800" },
    low: { label: "Low", class: "bg-slate-100 text-slate-800 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700" },
  };

  const { label, class: colorClass } = config[priority];

  return (
    <Badge variant="outline" className={cn("font-medium", colorClass, className)}>
      {label}
    </Badge>
  );
}

export function TypeBadge({ type, className }: { type: ProblemType; className?: string }) {
  return (
    <Badge variant="secondary" className={cn("capitalize", className)}>
      {type}
    </Badge>
  );
}
