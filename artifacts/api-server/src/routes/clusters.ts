import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, fraudClustersTable } from "@workspace/db";
import {
  ListFraudClustersResponse,
  CreateFraudClusterBody,
  GetFraudClusterParams,
  GetFraudClusterResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/clusters", async (_req, res): Promise<void> => {
  const clusters = await db.select().from(fraudClustersTable).orderBy(fraudClustersTable.lastActivity);

  const mapped = clusters.map((c) => ({
    ...c,
    firstDetected: c.firstDetected.toISOString(),
    lastActivity: c.lastActivity.toISOString(),
    description: c.description ?? null,
  }));

  res.json(ListFraudClustersResponse.parse(mapped));
});

router.post("/clusters", async (req, res): Promise<void> => {
  const parsed = CreateFraudClusterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [cluster] = await db.insert(fraudClustersTable).values({
    name: parsed.data.name,
    patternType: parsed.data.patternType,
    memberCount: parsed.data.memberCount,
    riskLevel: parsed.data.riskLevel,
    aiConfidence: parsed.data.aiConfidence,
    description: parsed.data.description ?? null,
  }).returning();

  res.status(201).json(GetFraudClusterResponse.parse({
    ...cluster,
    firstDetected: cluster.firstDetected.toISOString(),
    lastActivity: cluster.lastActivity.toISOString(),
    description: cluster.description ?? null,
  }));
});

router.get("/clusters/:id", async (req, res): Promise<void> => {
  const params = GetFraudClusterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [cluster] = await db.select().from(fraudClustersTable).where(eq(fraudClustersTable.id, params.data.id));
  if (!cluster) {
    res.status(404).json({ error: "Fraud cluster not found" });
    return;
  }

  res.json(GetFraudClusterResponse.parse({
    ...cluster,
    firstDetected: cluster.firstDetected.toISOString(),
    lastActivity: cluster.lastActivity.toISOString(),
    description: cluster.description ?? null,
  }));
});

export default router;
