
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { jest, beforeAll, afterAll, afterEach } from "@jest/globals";

let mongo;

process.env.JWT_SECRET = "test-secret-not-for-production";
process.env.NODE_ENV = "test";

// Mock Redis before importing application modules
jest.unstable_mockModule("../src/config/redis.js", () => ({
  getRedis: () => null,
  isRedisAvailable: () => false,
  closeRedis: async () => {}
}));

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterEach(async () => {
  const collections = mongoose.connection.collections;

  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();

  if (mongo) {
    await mongo.stop();
  }
});
