import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, institutionsTable } from "@workspace/db";
import {
  ListInstitutionsResponse,
  CreateInstitutionBody,
  GetInstitutionParams,
  GetInstitutionResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/institutions", async (_req, res): Promise<void> => {
  const institutions = await db.select().from(institutionsTable).orderBy(institutionsTable.joinedAt);

  const mapped = institutions.map((i) => ({
    ...i,
    joinedAt: i.joinedAt.toISOString(),
  }));

  res.json(ListInstitutionsResponse.parse(mapped));
});

router.post("/institutions", async (req, res): Promise<void> => {
  const parsed = CreateInstitutionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [institution] = await db.insert(institutionsTable).values({
    name: parsed.data.name,
    type: parsed.data.type,
    country: parsed.data.country,
  }).returning();

  res.status(201).json(GetInstitutionResponse.parse({
    ...institution,
    joinedAt: institution.joinedAt.toISOString(),
  }));
});

router.get("/institutions/:id", async (req, res): Promise<void> => {
  const params = GetInstitutionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [institution] = await db.select().from(institutionsTable).where(eq(institutionsTable.id, params.data.id));
  if (!institution) {
    res.status(404).json({ error: "Institution not found" });
    return;
  }

  res.json(GetInstitutionResponse.parse({
    ...institution,
    joinedAt: institution.joinedAt.toISOString(),
  }));
});

export default router;
