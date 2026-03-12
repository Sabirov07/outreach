import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Better connection handling for serverless
const prismaClientOptions = {
  log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
  // Connection pool settings
  __internal: {
    engine: {
      // Prevent connection exhaustion
      connectorType: "node-postgres",
    },
  },
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient(prismaClientOptions);

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

// Auto-reconnect on connection errors
prisma.$on("error", async (e) => {
  if (e.message.includes("connection")) {
    console.log("Connection error, attempting reconnect...");
    try {
      await prisma.$disconnect();
      // @ts-ignore
      globalForPrisma.prisma = undefined;
      // Recreate connection
      globalThis.location?.reload?.();
    } catch (err) {
      console.error("Reconnect failed:", err);
    }
  }
});
