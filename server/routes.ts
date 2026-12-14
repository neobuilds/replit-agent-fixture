import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "./db";
import { leads } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.get("/api/leads", async (_req, res) => res.json(db ? await db.select().from(leads) : []));
  app.use("/api", (_req, res) => res.status(404).json({ error: "not found" }));
  return createServer(app);
}
