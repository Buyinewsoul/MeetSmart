import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || "sk-dummy-key"
});

/**
 * Transcribes audio using OpenAI's Whisper model
 * @param base64Audio Base64 encoded audio data
 * @returns The transcribed text
 */
export async function transcribeAudio(base64Audio: string): Promise<string> {
  try {
    // Convert base64 to buffer
    const buffer = Buffer.from(base64Audio, 'base64');
    
    // Create a File object from the buffer
    const file = new File([buffer], 'audio.webm', { type: 'audio/webm' });
    
    // Send to OpenAI for transcription
    const response = await openai.audio.transcriptions.create({
      file,
      model: "whisper-1",
    });
    
    return response.text;
  } catch (error) {
    console.error('Transcription error:', error);
    throw new Error('Failed to transcribe audio: ' + (error instanceof Error ? error.message : 'Unknown error'));
  }
}

/**
 * Extracts action items from a meeting transcription
 * @param transcription The meeting transcription text
 * @returns Array of action items
 */
export async function extractActionItems(transcription: string): Promise<string[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert at analyzing meeting transcripts and identifying action items. Extract all action items from the transcript as a JSON array of strings. Focus on tasks that were assigned, commitments made, or follow-ups needed. Include only the action items, not any explanatory text."
        },
        {
          role: "user",
          content: transcription
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content);
    return result.actionItems || [];
  } catch (error) {
    console.error('Action item extraction error:', error);
    throw new Error('Failed to extract action items: ' + (error instanceof Error ? error.message : 'Unknown error'));
  }
}

/**
 * Generates a concise summary of the meeting
 * @param transcription The meeting transcription text
 * @returns A summary of the meeting
 */
export async function generateSummary(transcription: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert at summarizing meetings. Create a concise summary (2-4 paragraphs) of the key points discussed, decisions made, and overall purpose of the meeting. Do not include action items separately - they will be handled elsewhere."
        },
        {
          role: "user",
          content: transcription
        }
      ]
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('Summary generation error:', error);
    throw new Error('Failed to generate summary: ' + (error instanceof Error ? error.message : 'Unknown error'));
  }
}
