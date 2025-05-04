import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useRecorder } from "@/hooks/useRecorder";
import { useTranscription } from "@/hooks/useTranscription";
import { X, Mic } from "lucide-react";

const RecordMeeting = () => {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  
  // Initialize audio recorder and transcription
  const { 
    isRecording, 
    startRecording, 
    stopRecording, 
    recordingTime, 
    audioBlob,
    isProcessing
  } = useRecorder();
  
  const { 
    transcription, 
    actionItems, 
    isTranscribing,
    transcribeAudio
  } = useTranscription();

  useEffect(() => {
    if (audioBlob && !isRecording && !isProcessing) {
      transcribeAudio(audioBlob);
    }
  }, [audioBlob, isRecording, isProcessing, transcribeAudio]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!title) {
        throw new Error("Please enter a meeting title");
      }
      
      if (!transcription) {
        throw new Error("No transcription available to save");
      }

      // Save meeting first
      const meetingResponse = await apiRequest('POST', '/api/meetings', {
        title,
        transcription,
        duration: recordingTime
      });
      
      const meetingData = await meetingResponse.json();
      
      // Then save action items
      if (actionItems.length > 0) {
        await Promise.all(actionItems.map(item => 
          apiRequest('POST', '/api/action-items', {
            text: item,
            meetingId: meetingData.id,
            completed: false
          })
        ));
      }

      return meetingData;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/meetings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/meetings/recent'] });
      toast({
        title: "Meeting saved",
        description: "Your meeting has been saved successfully.",
      });
      navigate(`/meetings/${data.id}`);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to save meeting: " + error.message,
        variant: "destructive",
      });
    }
  });

  const handleClose = () => {
    if (isRecording) {
      if (confirm("Recording in progress. Are you sure you want to discard it?")) {
        stopRecording();
        navigate("/");
      }
    } else {
      navigate("/");
    }
  };

  const handleSave = () => {
    saveMutation.mutate();
  };

  return (
    <div className="p-6">
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">New Meeting</h3>
          <div>
            <Button variant="ghost" size="icon" onClick={handleClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>
        
        <div className="mb-4">
          <label htmlFor="meetingTitle" className="block text-sm font-medium text-gray-700 mb-1">Meeting Title</label>
          <Input
            id="meetingTitle"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter meeting title"
            className="w-full"
          />
        </div>
        
        <div className="mb-6 text-center">
          <div 
            id="recordingStatus" 
            className={`mb-3 text-sm font-medium ${isRecording ? 'text-accent-red recording-pulse' : 'text-gray-500'}`}
          >
            {isRecording 
              ? `Recording... (${Math.floor(recordingTime / 60)}:${(recordingTime % 60).toString().padStart(2, '0')})` 
              : isProcessing 
                ? "Processing recording..."
                : isTranscribing
                  ? "Transcribing audio..."
                  : "Ready to record"}
          </div>
          <div className="flex justify-center mb-4">
            <Button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isProcessing || isTranscribing || saveMutation.isPending}
              className={`w-16 h-16 rounded-full flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                isRecording 
                  ? 'bg-gray-500 hover:bg-gray-600 focus:ring-gray-500' 
                  : 'bg-accent-red hover:bg-red-600 focus:ring-red-500'
              }`}
            >
              <Mic className="h-8 w-8" />
            </Button>
          </div>
          <div className="text-sm text-gray-500">
            {isRecording ? "Press to stop recording" : "Press to start recording"}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-md font-medium mb-2">Transcription</h4>
            <div className="bg-gray-50 p-4 rounded-md h-64 overflow-y-auto text-sm">
              {isTranscribing ? (
                <div className="flex items-center justify-center h-full text-gray-400">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mr-3"></div>
                  Transcribing...
                </div>
              ) : transcription ? (
                transcription
              ) : (
                <div className="text-gray-400 italic">Transcription will appear here as you speak...</div>
              )}
            </div>
          </div>
          
          <div>
            <h4 className="text-md font-medium mb-2">Action Items</h4>
            <div className="bg-gray-50 p-4 rounded-md h-64 overflow-y-auto text-sm">
              {isTranscribing ? (
                <div className="flex items-center justify-center h-full text-gray-400">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mr-3"></div>
                  Extracting action items...
                </div>
              ) : actionItems.length > 0 ? (
                <ul>
                  {actionItems.map((item, index) => (
                    <li key={index} className="flex items-start mb-1">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-accent-green flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-gray-400 italic">Action items will be automatically extracted from your conversation...</div>
              )}
            </div>
          </div>
        </div>
        
        <div className="mt-6 flex justify-end">
          <Button
            onClick={handleSave}
            disabled={!transcription || isRecording || isTranscribing || isProcessing || !title || saveMutation.isPending}
            className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded"
          >
            {saveMutation.isPending ? "Saving..." : "Save Meeting Notes"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default RecordMeeting;
