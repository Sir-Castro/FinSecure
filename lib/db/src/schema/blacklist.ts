import { pgTable, text, serial, timestamp, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const blacklistTable = pgTable("blacklist_entries", {
  id: serial("id").primaryKey(),
  entityType: text("entity_type").notNull(),
  identifier: text("identifier").notNull(),
  riskScore: real("risk_score").notNull().default(0),
  riskLevel: text("risk_level").notNull().default("low"),
  reportedBy: text("reported_by").notNull(),
  reportedAt: timestamp("reported_at", { withTimezone: true }).notNull().defaultNow(),
  status: text("status").notNull().default("active"),
  tags: text("tags").array().notNull().default([]),
  notes: text("notes"),
});

export const insertBlacklistSchema = createInsertSchema(blacklistTable).omit({ id: true, reportedAt: true });
export type InsertBlacklist = z.infer<typeof insertBlacklistSchema>;
export type BlacklistEntry = typeof blacklistTable.$inferSelect;
