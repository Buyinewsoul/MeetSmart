import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Clock, Download, CheckCircle, Edit, Trash } from "lucide-react";
import { Meeting as MeetingType, ActionItem } from "@shared/schema";
import { formatDate, formatDuration, downloadMeetingMinutes } from "@/lib/utils";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import TranscriptionView from "@/components/meetings/TranscriptionView";
import ActionItemsList from "@/components/meetings/ActionItemsList";
import MeetingMinutes from "@/components/meetings/MeetingMinutes";
import { useState } from "react";

const Meeting = () => {
  const params = useParams();
  const id = parseInt(params.id);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'transcription' | 'minutes'>('transcription');

  const { data: meeting, isLoading, isError } = useQuery<MeetingType>({
    queryKey: [`/api/meetings/${id}`],
  });

  const { data: actionItems, isLoading: actionsLoading } = useQuery<ActionItem[]>({
    queryKey: [`/api/meetings/${id}/actions`],
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('DELETE', `/api/meetings/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/meetings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/meetings/recent'] });
      toast({
        title: "Meeting deleted",
        description: "The meeting has been successfully deleted.",
      });
      navigate('/meetings');
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete meeting: " + error.message,
        variant: "destructive",
      });
    }
  });

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this meeting? This action cannot be undone.")) {
      deleteMutation.mutate();
    }
  };

  const handleExport = async () => {
    try {
      const response = await apiRequest('GET', `/api/meetings/${id}/export`);
      const data = await response.json();
      downloadMeetingMinutes(meeting?.title || 'Meeting', data.minutes);
      toast({
        title: "Export successful",
        description: "Meeting minutes have been downloaded.",
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Could not export meeting minutes: " + error.message,
        variant: "destructive",
      });
    }
  };

  if (isError) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-6">
          <Button variant="ghost" onClick={() => navigate('/meetings')} className="mr-2">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Meeting not found</h2>
          <p className="text-gray-600 mb-6">The meeting you're looking for doesn't exist or has been deleted.</p>
          <Button onClick={() => navigate('/meetings')}>
            Go to Meetings
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-6">
          <Button variant="ghost" disabled>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
        <div className="bg-white rounded-lg shadow p-8 flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
          <p className="mt-4 text-gray-600">Loading meeting details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <div className="flex items-center">
          <Button variant="ghost" onClick={() => navigate('/meetings')} className="mr-2">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h1 className="text-2xl font-bold">{meeting?.title}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" onClick={() => navigate(`/meetings/${id}/edit`)}>
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            <Trash className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-4 flex items-center">
          <Calendar className="h-6 w-6 text-primary mr-3" />
          <div>
            <p className="text-sm text-gray-500">Date</p>
            <p className="font-medium">{formatDate(meeting?.date || "")}</p>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 flex items-center">
          <Clock className="h-6 w-6 text-primary mr-3" />
          <div>
            <p className="text-sm text-gray-500">Duration</p>
            <p className="font-medium">{formatDuration(meeting?.duration || 0)}</p>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 flex items-center">
          <CheckCircle className="h-6 w-6 text-primary mr-3" />
          <div>
            <p className="text-sm text-gray-500">Action Items</p>
            <p className="font-medium">{actionItems?.length || 0} items</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="border-b">
          <nav className="flex">
            <button
              className={`px-5 py-3 font-medium ${activeTab === 'transcription' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
              onClick={() => setActiveTab('transcription')}
            >
              Transcription & Action Items
            </button>
            <button
              className={`px-5 py-3 font-medium ${activeTab === 'minutes' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
              onClick={() => setActiveTab('minutes')}
            >
              Meeting Minutes
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'transcription' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TranscriptionView transcription={meeting?.transcription || ""} />
              <ActionItemsList 
                meetingId={id} 
                actionItems={actionItems || []} 
                isLoading={actionsLoading} 
              />
            </div>
          ) : (
            <MeetingMinutes 
              meeting={meeting!} 
              actionItems={actionItems || []} 
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Meeting;
