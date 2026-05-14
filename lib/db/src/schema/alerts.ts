import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const threatAlertsTable = pgTable("threat_alerts", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  severity: text("severity").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  detectedAt: timestamp("detected_at", { withTimezone: true }).notNull().defaultNow(),
  status: text("status").notNull().default("open"),
  affectedEntities: integer("affected_entities").notNull().default(0),
  institutionId: integer("institution_id"),
  relatedPatternId: integer("related_pattern_id"),
});

export const insertThreatAlertSchema = createInsertSchema(threatAlertsTable).omit({ id: true, detectedAt: true });
export type InsertThreatAlert = z.infer<typeof insertThreatAlertSchema>;
export type ThreatAlert = typeof threatAlertsTable.$inferSelect;
