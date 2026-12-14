import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./replitAuth";
import { db } from "./db";
import { leads } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  await setupAuth(app);
  app.get("/api/health", (_req, res) => res.json({ ok: true, slug: process.env.REPL_SLUG ?? null }));
  app.get("/api/leads", async (_req, res) => res.json(await db.select().from(leads)));
  return createServer(app);
}
