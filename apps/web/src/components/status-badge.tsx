import { AlertTriangle, CheckCircle2, CircleDashed, Clock3, MinusCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ReviewState } from "@/lib/semester/types";

const statusConfig = {
  confirmed: {
    label: "Reviewed",
    icon: CheckCircle2,
    className: "border-green-200 bg-green-50 text-green-800",
  },
  needs_review: {
    label: "Needs review",
    icon: AlertTriangle,
    className: "border-red-200 bg-red-50 text-red-800",
  },
  draft: {
    label: "Draft",
    icon: CircleDashed,
    className: "border-slate-200 bg-slate-50 text-slate-700",
  },
  ignored: {
    label: "Skipped",
    icon: MinusCircle,
    className: "border-slate-200 bg-slate-100 text-slate-600",
  },
} satisfies Record<ReviewState, { label: string; icon: typeof Clock3; className: string }>;

export function StatusBadge({ state, className }: { state: ReviewState; className?: string }) {
  const config = statusConfig[state];
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={cn("gap-1 rounded-md px-2 py-1", config.className, className)}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {config.label}
    </Badge>
  );
}
