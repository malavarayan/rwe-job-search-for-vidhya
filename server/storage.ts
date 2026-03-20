import type { Job, InsertJob } from "@shared/schema";

export interface IStorage {
  getJobs(): Promise<Job[]>;
  getJob(id: number): Promise<Job | undefined>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: number, updates: Partial<InsertJob>): Promise<Job | undefined>;
  deleteJob(id: number): Promise<boolean>;
  searchJobs(query: string): Promise<Job[]>;
  getJobsByStatus(status: string): Promise<Job[]>;
  getStats(): Promise<{
    total: number;
    newCount: number;
    appliedCount: number;
    interviewCount: number;
    savedCount: number;
    sources: Record<string, number>;
    workTypes: Record<string, number>;
    companies: Record<string, number>;
  }>;
}

export class MemStorage implements IStorage {
  private jobs: Map<number, Job>;
  private currentId: number;

  constructor() {
    this.jobs = new Map();
    this.currentId = 1;
  }

  async getJobs(): Promise<Job[]> {
    return Array.from(this.jobs.values()).sort(
      (a, b) => new Date(b.datePosted).getTime() - new Date(a.datePosted).getTime()
    );
  }

  async getJob(id: number): Promise<Job | undefined> {
    return this.jobs.get(id);
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const id = this.currentId++;
    const job: Job = {
      id,
      title: insertJob.title,
      company: insertJob.company,
      location: insertJob.location,
      salary: insertJob.salary ?? null,
      datePosted: insertJob.datePosted,
      workType: insertJob.workType,
      source: insertJob.source,
      url: insertJob.url,
      description: insertJob.description,
      tags: insertJob.tags,
      status: insertJob.status ?? "new",
      notes: insertJob.notes ?? null,
    };
    this.jobs.set(id, job);
    return job;
  }

  async updateJob(id: number, updates: Partial<InsertJob>): Promise<Job | undefined> {
    const existing = this.jobs.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates };
    this.jobs.set(id, updated);
    return updated;
  }

  async deleteJob(id: number): Promise<boolean> {
    return this.jobs.delete(id);
  }

  async searchJobs(query: string): Promise<Job[]> {
    const q = query.toLowerCase();
    const all = await this.getJobs();
    return all.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        j.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  async getJobsByStatus(status: string): Promise<Job[]> {
    const all = await this.getJobs();
    return all.filter((j) => j.status === status);
  }

  async getStats() {
    const all = await this.getJobs();
    const sources: Record<string, number> = {};
    const workTypes: Record<string, number> = {};
    const companies: Record<string, number> = {};

    let newCount = 0;
    let appliedCount = 0;
    let interviewCount = 0;
    let savedCount = 0;

    for (const job of all) {
      sources[job.source] = (sources[job.source] || 0) + 1;
      workTypes[job.workType] = (workTypes[job.workType] || 0) + 1;
      companies[job.company] = (companies[job.company] || 0) + 1;

      if (job.status === "new") newCount++;
      if (job.status === "applied") appliedCount++;
      if (job.status === "interview") interviewCount++;
      if (job.status === "saved") savedCount++;
    }

    return {
      total: all.length,
      newCount,
      appliedCount,
      interviewCount,
      savedCount,
      sources,
      workTypes,
      companies,
    };
  }
}

export const storage = new MemStorage();
