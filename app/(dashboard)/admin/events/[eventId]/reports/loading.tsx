import { ReportSkeleton } from "@/components/dashboard/reports/report-skeleton";

export default function ReportsLoading() {
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
        <div className="h-8 w-72 max-w-full animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-slate-200" />
      </div>
      <div className="h-10 w-full animate-pulse rounded bg-slate-200/70" />
      <ReportSkeleton />
    </div>
  );
}
