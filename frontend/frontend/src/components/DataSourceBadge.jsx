import { Database } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function DataSourceBadge({ className = "" }) {
  return (
    <Badge
      variant="outline"
      className={`bg-cyan-500/10 text-cyan-300 border-cyan-500/30 gap-1.5 ${className}`}
      data-testid="data-badge-synthetic"
    >
      <Database className="h-3.5 w-3.5" />
      <span className="font-semibold">PAN-INDIA SYNTHETIC DATASET</span>
    </Badge>
  );
}
