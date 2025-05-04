import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { transcribeAudio, extractActionItems, generateSummary } from "./services/openai";
import { transcriptionRequestSchema, meetingMinutesSchema, insertMeetingSchema, insertActionItemSchema, updateMeetingSchema, updateActionItemSchema } from "@shared/schema";
import { ZodError } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Handle zod validation error
  const validateBody = (schema: any, body: any) => {
    try {
      return schema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        const formatted = error.format();
        throw new Error(`Validation error: ${JSON.stringify(formatted)}`);
      }
      throw error;
    }
  };

  // Meeting endpoints
  app.get('/api/meetings', async (req, res) => {
    try {
      const meetings = await storage.getMeetings();
      res.json(meetings);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.get('/api/meetings/recent', async (req, res) => {
    try {
      const meetings = await storage.getRecentMeetings(3);
      res.json(meetings);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.post('/api/meetings', async (req, res) => {
    try {
      const validatedData = validateBody(insertMeetingSchema, req.body);
      const meeting = await storage.createMeeting(validatedData);
      res.status(201).json(meeting);
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.get('/api/meetings/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const meeting = await storage.getMeeting(id);
      
      if (!meeting) {
        return res.status(404).json({ error: 'Meeting not found' });
      }
      
      res.json(meeting);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.patch('/api/meetings/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = validateBody(updateMeetingSchema, req.body);
      
      const meeting = await storage.getMeeting(id);
      if (!meeting) {
        return res.status(404).json({ error: 'Meeting not found' });
      }
      
      const updatedMeeting = await storage.updateMeeting(id, validatedData);
      res.json(updatedMeeting);
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.delete('/api/meetings/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      // Check if meeting exists
      const meeting = await storage.getMeeting(id);
      if (!meeting) {
        return res.status(404).json({ error: 'Meeting not found' });
      }
      
      // Delete associated action items first
      const actionItems = await storage.getActionItemsByMeeting(id);
      for (const item of actionItems) {
        await storage.deleteActionItem(item.id);
      }
      
      // Then delete the meeting
      await storage.deleteMeeting(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // Action Items endpoints
  app.get('/api/meetings/:id/actions', async (req, res) => {
    try {
      const meetingId = parseInt(req.params.id);
      const actionItems = await storage.getActionItemsByMeeting(meetingId);
      res.json(actionItems);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.post('/api/action-items', async (req, res) => {
    try {
      const validatedData = validateBody(insertActionItemSchema, req.body);
      
      // Check if the meeting exists
      const meeting = await storage.getMeeting(validatedData.meetingId);
      if (!meeting) {
        return res.status(404).json({ error: 'Meeting not found' });
      }
      
      const actionItem = await storage.createActionItem(validatedData);
      res.status(201).json(actionItem);
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.patch('/api/action-items/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = validateBody(updateActionItemSchema, req.body);
      
      const actionItem = await storage.getActionItem(id);
      if (!actionItem) {
        return res.status(404).json({ error: 'Action item not found' });
      }
      
      const updatedActionItem = await storage.updateActionItem(id, validatedData);
      res.json(updatedActionItem);
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.delete('/api/action-items/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      // Check if action item exists
      const actionItem = await storage.getActionItem(id);
      if (!actionItem) {
        return res.status(404).json({ error: 'Action item not found' });
      }
      
      await storage.deleteActionItem(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // Transcription endpoint
  app.post('/api/transcribe', async (req, res) => {
    try {
      const { audio } = validateBody(transcriptionRequestSchema, req.body);
      
      if (!audio) {
        return res.status(400).json({ error: 'Audio data is required' });
      }
      
      // Transcribe audio using OpenAI
      const transcription = await transcribeAudio(audio);
      
      // Extract action items from transcription
      const actionItems = await extractActionItems(transcription);
      
      res.json({ transcription, actionItems });
    } catch (error) {
      console.error('Transcription error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Transcription failed' });
    }
  });

  // Export meeting minutes
  app.get('/api/meetings/:id/export', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      // Get meeting details
      const meeting = await storage.getMeeting(id);
      if (!meeting) {
        return res.status(404).json({ error: 'Meeting not found' });
      }
      
      // Get action items
      const actionItems = await storage.getActionItemsByMeeting(id);
      
      // Generate meeting summary if it doesn't exist
      if (!meeting.summary && meeting.transcription) {
        const summary = await generateSummary(meeting.transcription);
        await storage.updateMeeting(id, { summary });
        meeting.summary = summary;
      }
      
      // Format meeting minutes
      const minutes = formatMeetingMinutes(meeting, actionItems);
      
      res.json({ minutes });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to export meeting minutes' });
    }
  });

  function formatMeetingMinutes(meeting: any, actionItems: any[]) {
    const date = new Date(meeting.date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    let minutes = `MEETSMART MEETING MINUTES\n\n`;
    minutes += `Title: ${meeting.title}\n`;
    minutes += `Date: ${date}\n`;
    
    if (meeting.duration) {
      const durationMin = Math.floor(meeting.duration / 60);
      minutes += `Duration: ${durationMin} minute${durationMin !== 1 ? 's' : ''}\n\n`;
    } else {
      minutes += '\n';
    }
    
    if (meeting.summary) {
      minutes += `SUMMARY\n${meeting.summary}\n\n`;
    }
    
    minutes += `ACTION ITEMS\n`;
    if (actionItems.length > 0) {
      actionItems.forEach((item, index) => {
        minutes += `${index + 1}. ${item.text}\n`;
      });
    } else {
      minutes += 'No action items recorded.\n';
    }
    
    if (meeting.transcription) {
      minutes += `\nTRANSCRIPTION\n${meeting.transcription}\n`;
    }
    
    return minutes;
  }

  const httpServer = createServer(app);
  return httpServer;
}
