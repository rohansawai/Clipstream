"use client";

import { useState, useEffect, useCallback } from "react";
import { UploadDropzone } from "./upload-dropzone";
import { JobCard } from "./job-card";

interface AudioFile {
  id: string;
  filename: string;
  mimetype: string;
  size: number;
}

interface Job {
  id: string;
  jobType: string;
  status: string;
  progress: number;
  result: Record<string, unknown> | null;
  error: string | null;
  createdAt: string;
  audioFile: { filename: string };
}

const JOB_TYPES = [
  { value: "EXTRACT_METADATA", label: "Extract Metadata", description: "ID3 tags, duration, bitrate, codec info" },
  { value: "CONVERT_FORMAT", label: "Convert Format", description: "Coming in Sprint 3" },
  { value: "GENERATE_WAVEFORM", label: "Generate Waveform", description: "Coming in Sprint 3" },
  { value: "TRIM_CLIP", label: "Trim Clip", description: "Coming in Sprint 3" },
];

export function Dashboard() {
  const [uploadedFile, setUploadedFile] = useState<AudioFile | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isCreatingJob, setIsCreatingJob] = useState(false);

  const fetchJobs = useCallback(async () => {
    try {
      const res = await fetch("/api/jobs");
      if (res.ok) {
        const data = await res.json();
        setJobs(data);
      }
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
    }
  }, []);

  useEffect(() => {
    fetchJobs();

    const hasActiveJobs = jobs.some(
      (j) => j.status === "QUEUED" || j.status === "PROCESSING"
    );
    const interval = setInterval(fetchJobs, hasActiveJobs ? 2000 : 10000);
    return () => clearInterval(interval);
  }, [fetchJobs, jobs]);

  const handleCreateJob = async (jobType: string) => {
    if (!uploadedFile) return;
    setIsCreatingJob(true);

    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioFileId: uploadedFile.id,
          jobType,
        }),
      });

      if (res.ok) {
        setUploadedFile(null);
        await fetchJobs();
      }
    } catch (err) {
      console.error("Failed to create job:", err);
    } finally {
      setIsCreatingJob(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      {/* Upload section */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Upload Audio
        </h2>
        <UploadDropzone onUploadComplete={setUploadedFile} />

        {uploadedFile && (
          <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-900/30">
                <svg className="h-5 w-5 text-violet-600 dark:text-violet-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m9 9 10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {uploadedFile.filename}
                </p>
                <p className="text-xs text-zinc-500">
                  {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs font-medium text-zinc-500 uppercase tracking-wider">
                Choose a processing job
              </p>
              <div className="grid grid-cols-2 gap-2">
                {JOB_TYPES.map((jt) => (
                  <button
                    key={jt.value}
                    onClick={() => handleCreateJob(jt.value)}
                    disabled={isCreatingJob || jt.value !== "EXTRACT_METADATA"}
                    className={`rounded-lg border p-3 text-left transition-all
                      ${
                        jt.value === "EXTRACT_METADATA"
                          ? "border-zinc-200 hover:border-violet-400 hover:bg-violet-50 dark:border-zinc-700 dark:hover:border-violet-600 dark:hover:bg-violet-900/10"
                          : "cursor-not-allowed border-zinc-100 opacity-50 dark:border-zinc-800"
                      }
                    `}
                  >
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {jt.label}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      {jt.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Jobs section */}
      {jobs.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Processing Jobs
          </h2>
          <div className="space-y-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
