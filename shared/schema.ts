import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const meetings = pgTable("meetings", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  date: timestamp("date").notNull().defaultNow(),
  duration: integer("duration"),
  status: text("status").notNull().default("completed"),
  transcription: text("transcription"),
  summary: text("summary"),
  userId: integer("user_id").references(() => users.id),
});

export const insertMeetingSchema = createInsertSchema(meetings).pick({
  title: true,
  date: true,
  duration: true,
  status: true,
  transcription: true,
  summary: true,
  userId: true,
});

export const updateMeetingSchema = insertMeetingSchema.partial();

export const actionItems = pgTable("action_items", {
  id: serial("id").primaryKey(),
  text: text("text").notNull(),
  completed: boolean("completed").notNull().default(false),
  meetingId: integer("meeting_id").references(() => meetings.id).notNull(),
});

export const insertActionItemSchema = createInsertSchema(actionItems).pick({
  text: true,
  completed: true,
  meetingId: true,
});

export const updateActionItemSchema = insertActionItemSchema.partial();

// Custom schema for transcription request
export const transcriptionRequestSchema = z.object({
  audio: z.string(), // base64 encoded audio
  meetingId: z.number().optional(),
});

export const meetingMinutesSchema = z.object({
  meetingId: z.number(),
  includeTranscript: z.boolean().default(false),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertMeeting = z.infer<typeof insertMeetingSchema>;
export type Meeting = typeof meetings.$inferSelect;

export type InsertActionItem = z.infer<typeof insertActionItemSchema>;
export type ActionItem = typeof actionItems.$inferSelect;

export type TranscriptionRequest = z.infer<typeof transcriptionRequestSchema>;
export type MeetingMinutesRequest = z.infer<typeof meetingMinutesSchema>;
