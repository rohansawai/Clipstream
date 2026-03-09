"use client";

interface JobCardProps {
  job: {
    id: string;
    jobType: string;
    status: string;
    progress: number;
    result: Record<string, unknown> | null;
    error: string | null;
    createdAt: string;
    audioFile: {
      filename: string;
    };
  };
}

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  QUEUED: {
    bg: "bg-zinc-100 dark:bg-zinc-800",
    text: "text-zinc-700 dark:text-zinc-300",
    dot: "bg-zinc-400",
  },
  PROCESSING: {
    bg: "bg-amber-50 dark:bg-amber-900/20",
    text: "text-amber-700 dark:text-amber-400",
    dot: "bg-amber-500 animate-pulse",
  },
  COMPLETED: {
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    text: "text-emerald-700 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  FAILED: {
    bg: "bg-red-50 dark:bg-red-900/20",
    text: "text-red-700 dark:text-red-400",
    dot: "bg-red-500",
  },
};

const JOB_TYPE_LABELS: Record<string, string> = {
  EXTRACT_METADATA: "Extract Metadata",
  CONVERT_FORMAT: "Convert Format",
  GENERATE_WAVEFORM: "Generate Waveform",
  TRIM_CLIP: "Trim Clip",
};

function formatTime(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return `${diffSec}s ago`;
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return date.toLocaleDateString();
}

export function JobCard({ job }: JobCardProps) {
  const style = STATUS_STYLES[job.status] || STATUS_STYLES.QUEUED;

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {job.audioFile.filename}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500">
            {JOB_TYPE_LABELS[job.jobType] || job.jobType}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${style.bg} ${style.text}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
          {job.status}
        </span>
      </div>

      {job.status === "PROCESSING" && (
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Processing</span>
            <span>{job.progress}%</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-violet-600 transition-all duration-500"
              style={{ width: `${job.progress}%` }}
            />
          </div>
        </div>
      )}

      {job.status === "COMPLETED" && job.result && (
        <details className="mt-3">
          <summary className="cursor-pointer text-xs font-medium text-violet-600 hover:text-violet-700 dark:text-violet-400">
            View result
          </summary>
          <pre className="mt-2 max-h-48 overflow-auto rounded-lg bg-zinc-50 p-3 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {JSON.stringify(job.result, null, 2)}
          </pre>
        </details>
      )}

      {job.status === "FAILED" && job.error && (
        <p className="mt-3 text-xs text-red-500">{job.error}</p>
      )}

      <p className="mt-3 text-xs text-zinc-400">{formatTime(job.createdAt)}</p>
    </div>
  );
}
