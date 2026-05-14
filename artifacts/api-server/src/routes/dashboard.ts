import { Router, type IRouter } from "express";
import { db, blacklistTable, threatAlertsTable, fraudPatternsTable, fraudClustersTable, institutionsTable } from "@workspace/db";
import { count, eq, desc } from "drizzle-orm";
import {
  GetDashboardSummaryResponse,
  GetThreatTrendsResponse,
  GetTopPatternsResponse,
  GetRiskBreakdownResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const [blacklistCount] = await db.select({ count: count() }).from(blacklistTable);
  const [alertCount] = await db.select({ count: count() }).from(threatAlertsTable).where(eq(threatAlertsTable.status, "open"));
  const [patternCount] = await db.select({ count: count() }).from(fraudPatternsTable);
  const [clusterCount] = await db.select({ count: count() }).from(fraudClustersTable);
  const [institutionCount] = await db.select({ count: count() }).from(institutionsTable);
  const [criticalAlerts] = await db.select({ count: count() }).from(threatAlertsTable).where(eq(threatAlertsTable.severity, "critical"));
  const [highRisk] = await db.select({ count: count() }).from(blacklistTable).where(eq(blacklistTable.riskLevel, "high"));

  const summary = {
    totalBlacklistEntries: Number(blacklistCount?.count ?? 0),
    activeAlerts: Number(alertCount?.count ?? 0),
    fraudPatternsShared: Number(patternCount?.count ?? 0),
    aiClustersDetected: Number(clusterCount?.count ?? 0),
    networkInstitutions: Number(institutionCount?.count ?? 0),
    threatsPreventedThisMonth: 1284,
    criticalAlerts: Number(criticalAlerts?.count ?? 0),
    highRiskEntities: Number(highRisk?.count ?? 0),
  };

  res.json(GetDashboardSummaryResponse.parse(summary));
});

router.get("/dashboard/threat-trends", async (_req, res): Promise<void> => {
  const trends = [
    { date: "2026-05-01", alerts: 42, patterns: 8, blacklistHits: 127 },
    { date: "2026-05-02", alerts: 38, patterns: 11, blacklistHits: 143 },
    { date: "2026-05-03", alerts: 67, patterns: 14, blacklistHits: 198 },
    { date: "2026-05-04", alerts: 53, patterns: 9, blacklistHits: 167 },
    { date: "2026-05-05", alerts: 71, patterns: 17, blacklistHits: 221 },
    { date: "2026-05-06", alerts: 48, patterns: 12, blacklistHits: 189 },
    { date: "2026-05-07", alerts: 55, patterns: 15, blacklistHits: 203 },
    { date: "2026-05-08", alerts: 89, patterns: 22, blacklistHits: 287 },
    { date: "2026-05-09", alerts: 74, patterns: 18, blacklistHits: 241 },
    { date: "2026-05-10", alerts: 62, patterns: 13, blacklistHits: 218 },
    { date: "2026-05-11", alerts: 91, patterns: 25, blacklistHits: 312 },
    { date: "2026-05-12", alerts: 83, patterns: 21, blacklistHits: 298 },
    { date: "2026-05-13", alerts: 97, patterns: 28, blacklistHits: 341 },
    { date: "2026-05-14", alerts: 112, patterns: 31, blacklistHits: 387 },
  ];

  res.json(GetThreatTrendsResponse.parse(trends));
});

router.get("/dashboard/top-patterns", async (_req, res): Promise<void> => {
  const patterns = await db.select().from(fraudPatternsTable)
    .where(eq(fraudPatternsTable.status, "active"))
    .orderBy(desc(fraudPatternsTable.confidence))
    .limit(5);

  const mapped = patterns.map((p) => ({
    ...p,
    detectedAt: p.detectedAt.toISOString(),
    indicators: p.indicators ?? [],
    sharedBy: p.sharedBy ?? null,
  }));

  res.json(GetTopPatternsResponse.parse(mapped));
});

router.get("/dashboard/risk-breakdown", async (_req, res): Promise<void> => {
  const breakdown = [
    { category: "Account Takeover", count: 312, percentage: 31.2 },
    { category: "Synthetic Identity", count: 248, percentage: 24.8 },
    { category: "Card Fraud", count: 189, percentage: 18.9 },
    { category: "Money Laundering", count: 134, percentage: 13.4 },
    { category: "Phishing", count: 87, percentage: 8.7 },
    { category: "Insider Threat", count: 30, percentage: 3.0 },
  ];

  res.json(GetRiskBreakdownResponse.parse(breakdown));
});

export default router;
