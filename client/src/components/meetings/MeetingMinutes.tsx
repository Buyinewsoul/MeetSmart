import { Meeting, ActionItem } from "@shared/schema";
import { formatDate, formatDuration } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface MeetingMinutesProps {
  meeting: Meeting;
  actionItems: ActionItem[];
}

const MeetingMinutes = ({ meeting, actionItems }: MeetingMinutesProps) => {
  return (
    <Card className="p-8 max-w-4xl mx-auto">
      <CardContent className="p-0">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold">{meeting.title}</h1>
          <p className="text-gray-500">Meeting Minutes</p>
          <p className="text-gray-500">{formatDate(meeting.date)}</p>
        </div>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Meeting Details</h2>
          <Separator className="mb-3" />
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p><strong>Date:</strong> {formatDate(meeting.date)}</p>
              <p><strong>Duration:</strong> {formatDuration(meeting.duration || 0)}</p>
            </div>
          </div>
        </section>

        {meeting.summary && (
          <section className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Summary</h2>
            <Separator className="mb-3" />
            <p className="text-gray-800 whitespace-pre-wrap">{meeting.summary}</p>
          </section>
        )}

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Action Items</h2>
          <Separator className="mb-3" />
          {actionItems.length > 0 ? (
            <ul className="list-disc pl-6 space-y-2">
              {actionItems.map((item) => (
                <li key={item.id} className={item.completed ? "line-through text-gray-500" : ""}>
                  {item.text}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 italic">No action items were recorded for this meeting.</p>
          )}
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">Notes</h2>
          <Separator className="mb-3" />
          <div className="whitespace-pre-wrap text-gray-800">
            {meeting.transcription || "No detailed notes available for this meeting."}
          </div>
        </section>
      </CardContent>
    </Card>
  );
};

export default MeetingMinutes;
