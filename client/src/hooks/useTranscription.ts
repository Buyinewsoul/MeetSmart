import { useState, useCallback } from 'react';
import { apiRequest } from '@/lib/queryClient';
import { blobToBase64 } from '@/lib/audio';
import { useToast } from '@/hooks/use-toast';

export function useTranscription() {
  const [transcription, setTranscription] = useState<string>('');
  const [actionItems, setActionItems] = useState<string[]>([]);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const { toast } = useToast();

  const transcribeAudio = useCallback(async (audioBlob: Blob) => {
    try {
      setIsTranscribing(true);
      
      // Convert audio blob to base64
      const base64Audio = await blobToBase64(audioBlob);
      
      // Send to backend for processing
      const response = await apiRequest('POST', '/api/transcribe', {
        audio: base64Audio
      });
      
      const data = await response.json();
      
      if (data.transcription) {
        setTranscription(data.transcription);
      }
      
      if (data.actionItems && Array.isArray(data.actionItems)) {
        setActionItems(data.actionItems);
      }
    } catch (error) {
      console.error('Error transcribing audio:', error);
      toast({
        title: 'Transcription failed',
        description: error instanceof Error ? error.message : 'An unknown error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsTranscribing(false);
    }
  }, [toast]);

  return {
    transcription,
    actionItems,
    isTranscribing,
    transcribeAudio,
  };
}
