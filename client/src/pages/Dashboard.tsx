import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Plus, Mic } from "lucide-react";
import MeetingCard from "@/components/meetings/MeetingCard";
import { Meeting, ActionItem } from "@shared/schema";

const Dashboard = () => {
  const [, navigate] = useLocation();
  
  const { data: meetings, isLoading: meetingsLoading } = useQuery<Meeting[]>({
    queryKey: ['/api/meetings/recent'],
  });

  const handleNewMeeting = () => {
    navigate("/record");
  };

  return (
    <div className="p-6">
      {/* Header with Tabs */}
      <header className="mb-6">
        <h2 className="text-2xl font-bold">Dashboard</h2>
        <div className="mt-4 border-b">
          <nav className="flex -mb-px">
            <a href="#" className="px-5 py-3 border-b-2 border-primary text-primary font-medium">Meetings</a>
          </nav>
        </div>
      </header>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Button 
          onClick={handleNewMeeting}
          className="bg-primary hover:bg-blue-600 text-white p-4 rounded-lg flex items-center justify-center gap-2 h-auto"
        >
          <Plus className="h-5 w-5" />
          New Meeting
        </Button>
      </div>

      {/* Recent Meetings Section */}
      <section className="mb-10">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Recent Meetings</h3>
          <Link href="/meetings">
            <a className="text-primary text-sm">View all</a>
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {meetingsLoading ? (
            <div className="col-span-3 text-center py-10">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-gray-500">Loading meetings...</p>
            </div>
          ) : meetings && meetings.length > 0 ? (
            meetings.map((meeting) => (
              <MeetingCard key={meeting.id} meeting={meeting} />
            ))
          ) : (
            <div className="col-span-3 bg-white rounded-lg shadow-sm border p-10 text-center">
              <Mic className="h-10 w-10 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No meetings yet</h3>
              <p className="text-gray-500 mb-6">Start recording your first meeting to see it here.</p>
              <Button onClick={handleNewMeeting} className="mx-auto">
                Record a Meeting
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
