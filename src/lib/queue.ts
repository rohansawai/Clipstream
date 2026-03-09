import { Queue } from "bullmq";
import { createRedisConnection } from "./redis";

export const QUEUE_NAME = "audio-processing";

const globalForQueue = globalThis as unknown as {
  audioQueue: Queue | undefined;
};

export const audioQueue =
  globalForQueue.audioQueue ??
  new Queue(QUEUE_NAME, {
    connection: createRedisConnection(),
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: "exponential", delay: 2000 },
      removeOnComplete: { age: 24 * 3600 },
      removeOnFail: { age: 7 * 24 * 3600 },
    },
  });

if (process.env.NODE_ENV !== "production")
  globalForQueue.audioQueue = audioQueue;
