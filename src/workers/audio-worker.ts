import "dotenv/config";
import { Pool } from "pg";
import { Worker, Job } from "bullmq";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import IORedis from "ioredis";
import { parseFile } from "music-metadata";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";
const QUEUE_NAME = "audio-processing";

const pool = new Pool({ connectionString: process.env.DATABASE_URL! });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
const connection = new IORedis(REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

interface AudioJobData {
  jobId: string;
  audioFileId: string;
  audioFilePath: string;
  jobType: string;
}

async function processAudioJob(job: Job<AudioJobData>) {
  const { jobId, audioFilePath, jobType } = job.data;

  await prisma.processingJob.update({
    where: { id: jobId },
    data: { status: "PROCESSING", progress: 0 },
  });

  try {
    let result: Record<string, unknown>;

    switch (jobType) {
      case "EXTRACT_METADATA":
        result = await extractMetadata(audioFilePath, job);
        break;
      case "CONVERT_FORMAT":
        result = { message: "Format conversion coming in Sprint 3" };
        await job.updateProgress(100);
        break;
      case "GENERATE_WAVEFORM":
        result = { message: "Waveform generation coming in Sprint 3" };
        await job.updateProgress(100);
        break;
      case "TRIM_CLIP":
        result = { message: "Clip trimming coming in Sprint 3" };
        await job.updateProgress(100);
        break;
      default:
        throw new Error(`Unknown job type: ${jobType}`);
    }

    await prisma.processingJob.update({
      where: { id: jobId },
      data: { status: "COMPLETED", progress: 100, result: result as never },
    });

    return result;
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    await prisma.processingJob.update({
      where: { id: jobId },
      data: { status: "FAILED", error: errorMessage },
    });

    throw error;
  }
}

async function extractMetadata(
  filePath: string,
  job: Job
): Promise<Record<string, unknown>> {
  await job.updateProgress(10);

  const metadata = await parseFile(filePath);

  await job.updateProgress(80);

  const result: Record<string, unknown> = {
    format: {
      container: metadata.format.container,
      codec: metadata.format.codec,
      duration: metadata.format.duration,
      bitrate: metadata.format.bitrate,
      sampleRate: metadata.format.sampleRate,
      numberOfChannels: metadata.format.numberOfChannels,
      lossless: metadata.format.lossless,
    },
    tags: {},
  };

  if (metadata.common) {
    result.tags = {
      title: metadata.common.title,
      artist: metadata.common.artist,
      album: metadata.common.album,
      year: metadata.common.year,
      genre: metadata.common.genre,
      track: metadata.common.track,
    };
  }

  await job.updateProgress(100);

  const duration = metadata.format.duration;
  if (duration) {
    await prisma.audioFile.update({
      where: { id: job.data.audioFileId },
      data: { duration },
    });
  }

  return result;
}

const worker = new Worker(QUEUE_NAME, processAudioJob, {
  connection,
  concurrency: 3,
  limiter: { max: 5, duration: 1000 },
});

worker.on("ready", () => {
  console.log(`Worker ready, listening on queue "${QUEUE_NAME}"`);
});

worker.on("completed", (job) => {
  console.log(`Job ${job.id} (${job.name}) completed`);
});

worker.on("failed", (job, error) => {
  console.log(`Job ${job?.id} (${job?.name}) failed: ${error.message}`);
});

async function shutdown() {
  console.log("Shutting down worker...");
  await worker.close();
  await prisma.$disconnect();
  await connection.quit();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

console.log("Audio processing worker started");
