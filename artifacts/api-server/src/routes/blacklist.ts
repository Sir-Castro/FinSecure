import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, blacklistTable } from "@workspace/db";
import {
  ListBlacklistEntriesQueryParams,
  ListBlacklistEntriesResponse,
  CreateBlacklistEntryBody,
  GetBlacklistEntryParams,
  GetBlacklistEntryResponse,
  UpdateBlacklistEntryParams,
  UpdateBlacklistEntryBody,
  UpdateBlacklistEntryResponse,
  DeleteBlacklistEntryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/blacklist", async (req, res): Promise<void> => {
  const query = ListBlacklistEntriesQueryParams.safeParse(req.query);
  const entries = await db.select().from(blacklistTable).orderBy(blacklistTable.reportedAt);

  let filtered = entries;
  if (query.success) {
    if (query.data.status) filtered = filtered.filter((e) => e.status === query.data.status);
    if (query.data.riskLevel) filtered = filtered.filter((e) => e.riskLevel === query.data.riskLevel);
    if (query.data.entityType) filtered = filtered.filter((e) => e.entityType === query.data.entityType);
  }

  const mapped = filtered.map((e) => ({
    ...e,
    reportedAt: e.reportedAt.toISOString(),
    tags: e.tags ?? [],
    notes: e.notes ?? null,
  }));

  res.json(ListBlacklistEntriesResponse.parse(mapped));
});

router.post("/blacklist", async (req, res): Promise<void> => {
  const parsed = CreateBlacklistEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [entry] = await db.insert(blacklistTable).values({
    entityType: parsed.data.entityType,
    identifier: parsed.data.identifier,
    riskScore: parsed.data.riskScore,
    riskLevel: parsed.data.riskLevel,
    reportedBy: parsed.data.reportedBy,
    tags: parsed.data.tags ?? [],
    notes: parsed.data.notes ?? null,
  }).returning();

  res.status(201).json(GetBlacklistEntryResponse.parse({
    ...entry,
    reportedAt: entry.reportedAt.toISOString(),
    tags: entry.tags ?? [],
    notes: entry.notes ?? null,
  }));
});

router.get("/blacklist/:id", async (req, res): Promise<void> => {
  const params = GetBlacklistEntryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [entry] = await db.select().from(blacklistTable).where(eq(blacklistTable.id, params.data.id));
  if (!entry) {
    res.status(404).json({ error: "Blacklist entry not found" });
    return;
  }

  res.json(GetBlacklistEntryResponse.parse({
    ...entry,
    reportedAt: entry.reportedAt.toISOString(),
    tags: entry.tags ?? [],
    notes: entry.notes ?? null,
  }));
});

router.patch("/blacklist/:id", async (req, res): Promise<void> => {
  const params = UpdateBlacklistEntryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateBlacklistEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [entry] = await db.update(blacklistTable).set(parsed.data).where(eq(blacklistTable.id, params.data.id)).returning();
  if (!entry) {
    res.status(404).json({ error: "Blacklist entry not found" });
    return;
  }

  res.json(UpdateBlacklistEntryResponse.parse({
    ...entry,
    reportedAt: entry.reportedAt.toISOString(),
    tags: entry.tags ?? [],
    notes: entry.notes ?? null,
  }));
});

router.delete("/blacklist/:id", async (req, res): Promise<void> => {
  const params = DeleteBlacklistEntryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [entry] = await db.delete(blacklistTable).where(eq(blacklistTable.id, params.data.id)).returning();
  if (!entry) {
    res.status(404).json({ error: "Blacklist entry not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
