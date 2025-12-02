import { createClient } from "redis";

const redisUrl =
  process.env.REDIS_URL ||
  `redis://${process.env.REDIS_HOST || "localhost"}:${
    process.env.REDIS_PORT || 6379
  }`;

const client = createClient({ url: redisUrl });

client.on("error", (err) => {
  console.error("Redis Client Error", err);
});

let isConnected = false;

export async function connectRedis() {
  if (!isConnected) {
    await client.connect();
    isConnected = true;
    console.log("Connected to Redis at", redisUrl);
  }
  return client;
}

export default client;
