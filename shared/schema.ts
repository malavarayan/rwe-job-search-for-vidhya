import { pgTable, text, serial, integer, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const jobs = pgTable("jobs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  company: text("company").notNull(),
  location: text("location").notNull(),
  salary: text("salary"),
  datePosted: text("date_posted").notNull(),
  workType: text("work_type").notNull(),
  source: text("source").notNull(),
  url: text("url").notNull(),
  description: text("description").notNull(),
  tags: text("tags").array().notNull(),
  status: text("status").notNull().default("new"),
  notes: text("notes"),
});

export const insertJobSchema = createInsertSchema(jobs).omit({ id: true });
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobs.$inferSelect;
