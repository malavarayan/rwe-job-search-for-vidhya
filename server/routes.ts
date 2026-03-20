import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { insertJobSchema } from "@shared/schema";
import seedData from "../seed-data.json";

export async function registerRoutes(server: Server, app: Express) {
  // Seed data on startup
  const existingJobs = await storage.getJobs();
  if (existingJobs.length === 0) {
    for (const job of seedData) {
      await storage.createJob(job as any);
    }
  }

  // Get all jobs
  app.get("/api/jobs", async (_req, res) => {
    const jobs = await storage.getJobs();
    res.json(jobs);
  });

  // Get job stats
  app.get("/api/stats", async (_req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  // Search jobs
  app.get("/api/jobs/search", async (req, res) => {
    const query = (req.query.q as string) || "";
    const jobs = await storage.searchJobs(query);
    res.json(jobs);
  });

  // Get single job
  app.get("/api/jobs/:id", async (req, res) => {
    const job = await storage.getJob(parseInt(req.params.id));
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json(job);
  });

  // Create job
  app.post("/api/jobs", async (req, res) => {
    const parsed = insertJobSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.message });
    }
    const job = await storage.createJob(parsed.data);
    res.status(201).json(job);
  });

  // Update job
  app.patch("/api/jobs/:id", async (req, res) => {
    const job = await storage.updateJob(parseInt(req.params.id), req.body);
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json(job);
  });

  // Delete job
  app.delete("/api/jobs/:id", async (req, res) => {
    const success = await storage.deleteJob(parseInt(req.params.id));
    if (!success) return res.status(404).json({ message: "Job not found" });
    res.json({ success: true });
  });
}
