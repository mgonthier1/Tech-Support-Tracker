import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { sqliteDb, problemsTable } from "../lib/sqlite.js";
import {
  ListProblemsQueryParams,
  CreateProblemBody,
  GetProblemParams,
  UpdateProblemParams,
  UpdateProblemBody,
  DeleteProblemParams,
  ResolveProblemParams,
  ResolveProblemBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/problems", async (req, res): Promise<void> => {
  const query = ListProblemsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { status, type, priority } = query.data;

  const conditions = [];
  if (status) conditions.push(eq(problemsTable.status, status));
  if (type) conditions.push(eq(problemsTable.type, type));
  if (priority) conditions.push(eq(problemsTable.priority, priority));

  const problems = sqliteDb
    .select()
    .from(problemsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(problemsTable.createdAt))
    .all();

  res.json(problems.map(formatProblem));
});

router.post("/problems", async (req, res): Promise<void> => {
  const parsed = CreateProblemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { title, description, type, priority } = parsed.data;

  const result = sqliteDb
    .insert(problemsTable)
    .values({
      title,
      description: description ?? null,
      type,
      priority: priority ?? "medium",
      status: "open",
    })
    .returning()
    .get();

  res.status(201).json(formatProblem(result));
});

router.get("/problems/stats", async (req, res): Promise<void> => {
  const all = sqliteDb.select().from(problemsTable).all();

  const byStatus = { open: 0, in_progress: 0, resolved: 0 };
  const byType = { hardware: 0, software: 0 };
  const byPriority = { low: 0, medium: 0, high: 0 };

  for (const p of all) {
    byStatus[p.status as keyof typeof byStatus]++;
    byType[p.type as keyof typeof byType]++;
    byPriority[p.priority as keyof typeof byPriority]++;
  }

  const recent = sqliteDb
    .select()
    .from(problemsTable)
    .orderBy(desc(problemsTable.createdAt))
    .limit(5)
    .all();

  res.json({
    total: all.length,
    byStatus,
    byType,
    byPriority,
    recentProblems: recent.map(formatProblem),
  });
});

router.get("/problems/:id", async (req, res): Promise<void> => {
  const params = GetProblemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const problem = sqliteDb
    .select()
    .from(problemsTable)
    .where(eq(problemsTable.id, params.data.id))
    .get();

  if (!problem) {
    res.status(404).json({ error: "Problem not found" });
    return;
  }

  res.json(formatProblem(problem));
});

router.patch("/problems/:id", async (req, res): Promise<void> => {
  const params = UpdateProblemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateProblemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {
    updatedAt: new Date().toISOString(),
  };

  const { title, description, type, status, priority, resolutionNotes } =
    parsed.data;

  if (title !== undefined) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (type !== undefined) updateData.type = type;
  if (status !== undefined) updateData.status = status;
  if (priority !== undefined) updateData.priority = priority;
  if (resolutionNotes !== undefined)
    updateData.resolutionNotes = resolutionNotes;

  if (status === "resolved" && !updateData.resolvedAt) {
    updateData.resolvedAt = new Date().toISOString();
  }

  const problem = sqliteDb
    .update(problemsTable)
    .set(updateData)
    .where(eq(problemsTable.id, params.data.id))
    .returning()
    .get();

  if (!problem) {
    res.status(404).json({ error: "Problem not found" });
    return;
  }

  res.json(formatProblem(problem));
});

router.delete("/problems/:id", async (req, res): Promise<void> => {
  const params = DeleteProblemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const problem = sqliteDb
    .delete(problemsTable)
    .where(eq(problemsTable.id, params.data.id))
    .returning()
    .get();

  if (!problem) {
    res.status(404).json({ error: "Problem not found" });
    return;
  }

  res.sendStatus(204);
});

router.patch("/problems/:id/resolve", async (req, res): Promise<void> => {
  const params = ResolveProblemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = ResolveProblemBody.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const problem = sqliteDb
    .update(problemsTable)
    .set({
      status: "resolved",
      resolvedAt: new Date().toISOString(),
      resolutionNotes: parsed.data.resolutionNotes ?? null,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(problemsTable.id, params.data.id))
    .returning()
    .get();

  if (!problem) {
    res.status(404).json({ error: "Problem not found" });
    return;
  }

  res.json(formatProblem(problem));
});

function formatProblem(p: typeof problemsTable.$inferSelect) {
  return {
    id: p.id,
    title: p.title,
    description: p.description ?? null,
    type: p.type,
    status: p.status,
    priority: p.priority,
    resolutionNotes: p.resolutionNotes ?? null,
    resolvedAt: p.resolvedAt ?? null,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

export default router;
