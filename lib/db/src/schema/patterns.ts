import { pgTable, text, serial, timestamp, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const fraudPatternsTable = pgTable("fraud_patterns", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  confidence: real("confidence").notNull().default(0),
  affectedInstitutions: integer("affected_institutions").notNull().default(0),
  detectedAt: timestamp("detected_at", { withTimezone: true }).notNull().defaultNow(),
  status: text("status").notNull().default("active"),
  indicators: text("indicators").array().notNull().default([]),
  sharedBy: text("shared_by"),
});

export const insertFraudPatternSchema = createInsertSchema(fraudPatternsTable).omit({ id: true, detectedAt: true });
export type InsertFraudPattern = z.infer<typeof insertFraudPatternSchema>;
export type FraudPattern = typeof fraudPatternsTable.$inferSelect;
