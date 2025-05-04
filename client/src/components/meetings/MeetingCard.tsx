import { Link } from "wouter";
import { Meeting, ActionItem } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { Calendar, Clock, Edit, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate, formatDuration } from "@/lib/utils";

interface MeetingCardProps {
  meeting: Meeting;
}

const MeetingCard = ({ meeting }: MeetingCardProps) => {
  const { data: actionItems } = useQuery<ActionItem[]>({
    queryKey: [`/api/meetings/${meeting.id}/actions`],
  });

  return (
    <div className="bg-white rounded-lg shadow-sm border p-4 hover:shadow-md transition">
      <div className="flex justify-between items-start mb-3">
        <Link href={`/meetings/${meeting.id}`}>
          <a className="font-medium hover:text-primary">{meeting.title}</a>
        </Link>
        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
          {meeting.status}
        </span>
      </div>
      <div className="text-gray-500 text-sm mb-3">
        <div className="flex items-center mb-1">
          <Calendar className="h-4 w-4 mr-1" />
          <span>{formatDate(meeting.date)}</span>
        </div>
        <div className="flex items-center">
          <Clock className="h-4 w-4 mr-1" />
          <span>{formatDuration(meeting.duration || 0)}</span>
        </div>
      </div>
      
      {actionItems && actionItems.length > 0 && (
        <div className="mb-4">
          <div className="text-xs font-medium text-gray-500 mb-1">ACTION ITEMS</div>
          <ul className="text-sm">
            {actionItems.slice(0, 2).map((item) => (
              <li key={item.id} className="flex items-start mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-accent-green flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="line-clamp-1">{item.text}</span>
              </li>
            ))}
            {actionItems.length > 2 && (
              <li className="text-xs text-gray-500 italic mt-1">
                + {actionItems.length - 2} more action items
              </li>
            )}
          </ul>
        </div>
      )}
      
      <div className="flex justify-between">
        <Link href={`/meetings/${meeting.id}`}>
          <Button variant="ghost" size="sm" className="text-sm text-gray-600 hover:text-primary">
            <Edit className="h-4 w-4 inline mr-1" />
            Edit
          </Button>
        </Link>
        <Link href={`/meetings/${meeting.id}/export`}>
          <Button variant="ghost" size="sm" className="text-sm text-gray-600 hover:text-primary">
            <Download className="h-4 w-4 inline mr-1" />
            Export
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default MeetingCard;
