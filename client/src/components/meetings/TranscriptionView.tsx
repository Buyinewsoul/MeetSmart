import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TranscriptionViewProps {
  transcription: string;
}

const TranscriptionView = ({ transcription }: TranscriptionViewProps) => {
  if (!transcription) {
    return (
      <Card className="h-[600px] flex items-center justify-center">
        <CardContent>
          <p className="text-gray-500 text-center">No transcription available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-[600px] overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Transcription</CardTitle>
      </CardHeader>
      <CardContent className="h-[calc(100%-60px)] overflow-y-auto">
        <div className="whitespace-pre-wrap">
          {transcription}
        </div>
      </CardContent>
    </Card>
  );
};

export default TranscriptionView;
