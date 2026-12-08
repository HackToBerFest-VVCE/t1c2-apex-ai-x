import { Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import DataSourceBadge from "@/components/DataSourceBadge";
import { DATASET_META } from "@/data/locations";

export default function DataDisclaimer({ className = "" }) {
  return (
    <Alert className={`bg-blue-500/10 border-blue-500/30 ${className}`}>
      <Info className="h-4 w-4 text-cyan-400" />
      <AlertTitle className="text-cyan-200 font-semibold flex flex-wrap items-center gap-2">
        <span>BhuKavach AI — Pan-India Self-Contained Dataset</span>
        <DataSourceBadge />
      </AlertTitle>
      <AlertDescription className="text-xs sm:text-sm text-slate-300 mt-1.5">
        Monitoring <strong>{DATASET_META.totalDistricts} landslide-prone districts</strong> across North, Northeast,
        East, West &amp; South India backed by <strong>{DATASET_META.totalObservations.toLocaleString()} telemetry observations</strong>,{" "}
        <strong>{DATASET_META.totalHistoricalEvents} historical incidents</strong>, and{" "}
        <strong>{DATASET_META.totalSatelliteImages} satellite rasters</strong> in the local <code className="text-cyan-300">dataset/</code> directory.
      </AlertDescription>
    </Alert>
  );
}

export function InlineDisclaimer({ children }) {
  return (
    <div className="flex items-start gap-2 text-xs text-slate-400 bg-slate-800/30 rounded-lg px-3 py-2 border border-slate-700/50">
      <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />
      <span className="leading-relaxed">{children}</span>
    </div>
  );
}
