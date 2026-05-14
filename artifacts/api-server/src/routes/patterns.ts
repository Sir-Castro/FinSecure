import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, fraudPatternsTable } from "@workspace/db";
import {
  ListFraudPatternsQueryParams,
  ListFraudPatternsResponse,
  CreateFraudPatternBody,
  GetFraudPatternParams,
  GetFraudPatternResponse,
  UpdateFraudPatternParams,
  UpdateFraudPatternBody,
  UpdateFraudPatternResponse,
  DeleteFraudPatternParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/patterns", async (req, res): Promise<void> => {
  const query = ListFraudPatternsQueryParams.safeParse(req.query);
  const patterns = await db.select().from(fraudPatternsTable).orderBy(fraudPatternsTable.detectedAt);

  let filtered = patterns;
  if (query.success) {
    if (query.data.category) filtered = filtered.filter((p) => p.category === query.data.category);
    if (query.data.status) filtered = filtered.filter((p) => p.status === query.data.status);
  }

  const mapped = filtered.map((p) => ({
    ...p,
    detectedAt: p.detectedAt.toISOString(),
    indicators: p.indicators ?? [],
    sharedBy: p.sharedBy ?? null,
  }));

  res.json(ListFraudPatternsResponse.parse(mapped));
});

router.post("/patterns", async (req, res): Promise<void> => {
  const parsed = CreateFraudPatternBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [pattern] = await db.insert(fraudPatternsTable).values({
    name: parsed.data.name,
    description: parsed.data.description,
    category: parsed.data.category,
    confidence: parsed.data.confidence,
    sharedBy: parsed.data.sharedBy ?? null,
    indicators: parsed.data.indicators ?? [],
  }).returning();

  res.status(201).json(GetFraudPatternResponse.parse({
    ...pattern,
    detectedAt: pattern.detectedAt.toISOString(),
    indicators: pattern.indicators ?? [],
    sharedBy: pattern.sharedBy ?? null,
  }));
});

router.get("/patterns/:id", async (req, res): Promise<void> => {
  const params = GetFraudPatternParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [pattern] = await db.select().from(fraudPatternsTable).where(eq(fraudPatternsTable.id, params.data.id));
  if (!pattern) {
    res.status(404).json({ error: "Fraud pattern not found" });
    return;
  }

  res.json(GetFraudPatternResponse.parse({
    ...pattern,
    detectedAt: pattern.detectedAt.toISOString(),
    indicators: pattern.indicators ?? [],
    sharedBy: pattern.sharedBy ?? null,
  }));
});

router.patch("/patterns/:id", async (req, res): Promise<void> => {
  const params = UpdateFraudPatternParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateFraudPatternBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [pattern] = await db.update(fraudPatternsTable).set(parsed.data).where(eq(fraudPatternsTable.id, params.data.id)).returning();
  if (!pattern) {
    res.status(404).json({ error: "Fraud pattern not found" });
    return;
  }

  res.json(UpdateFraudPatternResponse.parse({
    ...pattern,
    detectedAt: pattern.detectedAt.toISOString(),
    indicators: pattern.indicators ?? [],
    sharedBy: pattern.sharedBy ?? null,
  }));
});

router.delete("/patterns/:id", async (req, res): Promise<void> => {
  const params = DeleteFraudPatternParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [pattern] = await db.delete(fraudPatternsTable).where(eq(fraudPatternsTable.id, params.data.id)).returning();
  if (!pattern) {
    res.status(404).json({ error: "Fraud pattern not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
