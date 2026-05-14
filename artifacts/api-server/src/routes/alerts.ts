import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, threatAlertsTable } from "@workspace/db";
import {
  ListThreatAlertsQueryParams,
  ListThreatAlertsResponse,
  CreateThreatAlertBody,
  GetThreatAlertParams,
  GetThreatAlertResponse,
  UpdateThreatAlertParams,
  UpdateThreatAlertBody,
  UpdateThreatAlertResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/alerts", async (req, res): Promise<void> => {
  const query = ListThreatAlertsQueryParams.safeParse(req.query);
  const alerts = await db.select().from(threatAlertsTable).orderBy(threatAlertsTable.detectedAt);

  let filtered = alerts;
  if (query.success) {
    if (query.data.severity) filtered = filtered.filter((a) => a.severity === query.data.severity);
    if (query.data.status) filtered = filtered.filter((a) => a.status === query.data.status);
  }

  const mapped = filtered.map((a) => ({
    ...a,
    detectedAt: a.detectedAt.toISOString(),
    institutionId: a.institutionId ?? null,
    relatedPatternId: a.relatedPatternId ?? null,
  }));

  res.json(ListThreatAlertsResponse.parse(mapped));
});

router.post("/alerts", async (req, res): Promise<void> => {
  const parsed = CreateThreatAlertBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [alert] = await db.insert(threatAlertsTable).values({
    type: parsed.data.type,
    severity: parsed.data.severity,
    title: parsed.data.title,
    description: parsed.data.description,
    affectedEntities: parsed.data.affectedEntities ?? 0,
    institutionId: parsed.data.institutionId ?? null,
    relatedPatternId: parsed.data.relatedPatternId ?? null,
  }).returning();

  res.status(201).json(GetThreatAlertResponse.parse({
    ...alert,
    detectedAt: alert.detectedAt.toISOString(),
    institutionId: alert.institutionId ?? null,
    relatedPatternId: alert.relatedPatternId ?? null,
  }));
});

router.get("/alerts/:id", async (req, res): Promise<void> => {
  const params = GetThreatAlertParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [alert] = await db.select().from(threatAlertsTable).where(eq(threatAlertsTable.id, params.data.id));
  if (!alert) {
    res.status(404).json({ error: "Threat alert not found" });
    return;
  }

  res.json(GetThreatAlertResponse.parse({
    ...alert,
    detectedAt: alert.detectedAt.toISOString(),
    institutionId: alert.institutionId ?? null,
    relatedPatternId: alert.relatedPatternId ?? null,
  }));
});

router.patch("/alerts/:id", async (req, res): Promise<void> => {
  const params = UpdateThreatAlertParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateThreatAlertBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [alert] = await db.update(threatAlertsTable).set(parsed.data).where(eq(threatAlertsTable.id, params.data.id)).returning();
  if (!alert) {
    res.status(404).json({ error: "Threat alert not found" });
    return;
  }

  res.json(UpdateThreatAlertResponse.parse({
    ...alert,
    detectedAt: alert.detectedAt.toISOString(),
    institutionId: alert.institutionId ?? null,
    relatedPatternId: alert.relatedPatternId ?? null,
  }));
});

export default router;
