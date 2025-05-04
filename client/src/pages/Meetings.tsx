import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Plus, Mic, Search } from "lucide-react";
import MeetingCard from "@/components/meetings/MeetingCard";
import { Meeting } from "@shared/schema";
import { Input } from "@/components/ui/input";
import { useState } from "react";

const Meetings = () => {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  
  const { data: meetings, isLoading } = useQuery<Meeting[]>({
    queryKey: ['/api/meetings'],
  });

  const filteredMeetings = meetings?.filter(meeting => 
    meeting.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    meeting.transcription?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleNewMeeting = () => {
    navigate("/record");
  };

  return (
    <div className="p-6">
      {/* Header */}
      <header className="mb-6">
        <h2 className="text-2xl font-bold">All Meetings</h2>
      </header>

      {/* Search and Actions */}
      <div className="flex flex-col md:flex-row gap-4 mb-8 items-stretch md:items-center">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
          <Input
            placeholder="Search meetings..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button 
          onClick={handleNewMeeting}
          className="bg-primary hover:bg-blue-600 text-white rounded-lg flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <Plus className="h-5 w-5" />
          New Meeting
        </Button>
      </div>

      {/* Meetings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          <div className="col-span-3 text-center py-10">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-500">Loading meetings...</p>
          </div>
        ) : filteredMeetings && filteredMeetings.length > 0 ? (
          filteredMeetings.map((meeting) => (
            <MeetingCard key={meeting.id} meeting={meeting} />
          ))
        ) : (
          <div className="col-span-3 bg-white rounded-lg shadow-sm border p-10 text-center">
            <Mic className="h-10 w-10 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm ? "No meetings found" : "No meetings yet"}
            </h3>
            <p className="text-gray-500 mb-6">
              {searchTerm 
                ? "Try a different search term or clear the search"
                : "Start recording your first meeting to see it here."}
            </p>
            {!searchTerm && (
              <Button onClick={handleNewMeeting} className="mx-auto">
                Record a Meeting
              </Button>
            )}
            {searchTerm && (
              <Button variant="outline" onClick={() => setSearchTerm("")} className="mx-auto">
                Clear Search
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Meetings;
