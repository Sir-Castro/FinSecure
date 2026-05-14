import { pgTable, text, serial, timestamp, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const fraudClustersTable = pgTable("fraud_clusters", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  patternType: text("pattern_type").notNull(),
  memberCount: integer("member_count").notNull().default(0),
  riskLevel: text("risk_level").notNull().default("medium"),
  firstDetected: timestamp("first_detected", { withTimezone: true }).notNull().defaultNow(),
  lastActivity: timestamp("last_activity", { withTimezone: true }).notNull().defaultNow(),
  status: text("status").notNull().default("active"),
  aiConfidence: real("ai_confidence").notNull().default(0),
  description: text("description"),
});

export const insertFraudClusterSchema = createInsertSchema(fraudClustersTable).omit({ id: true, firstDetected: true, lastActivity: true });
export type InsertFraudCluster = z.infer<typeof insertFraudClusterSchema>;
export type FraudCluster = typeof fraudClustersTable.$inferSelect;
