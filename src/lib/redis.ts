import IORedis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

function createRedisConnection() {
  return new IORedis(REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });
}

const globalForRedis = globalThis as unknown as {
  redis: IORedis | undefined;
};

export const redis = globalForRedis.redis ?? createRedisConnection();

if (process.env.NODE_ENV !== "product ion") globalForRedis.redis = redis;

export { createRedisConnection };
