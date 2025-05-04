import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ActionItem } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Loader2, Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";

interface ActionItemsListProps {
  meetingId: number;
  actionItems: ActionItem[];
  isLoading: boolean;
}

const ActionItemsList = ({ meetingId, actionItems, isLoading }: ActionItemsListProps) => {
  const { toast } = useToast();
  const [newActionItem, setNewActionItem] = useState("");
  const [addingItem, setAddingItem] = useState(false);

  const toggleActionItem = useMutation({
    mutationFn: async (actionItem: ActionItem) => {
      return await apiRequest('PATCH', `/api/action-items/${actionItem.id}`, {
        completed: !actionItem.completed
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/meetings/${meetingId}/actions`] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update action item: " + error.message,
        variant: "destructive",
      });
    }
  });

  const addActionItem = useMutation({
    mutationFn: async (text: string) => {
      return await apiRequest('POST', '/api/action-items', {
        text,
        meetingId,
        completed: false
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/meetings/${meetingId}/actions`] });
      setNewActionItem("");
      setAddingItem(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to add action item: " + error.message,
        variant: "destructive",
      });
    }
  });

  const deleteActionItem = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest('DELETE', `/api/action-items/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/meetings/${meetingId}/actions`] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete action item: " + error.message,
        variant: "destructive",
      });
    }
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newActionItem.trim()) {
      addActionItem.mutate(newActionItem);
    }
  };

  return (
    <Card className="h-[600px] overflow-hidden">
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Action Items</CardTitle>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setAddingItem(true)}
          disabled={addingItem}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add
        </Button>
      </CardHeader>
      <CardContent className="h-[calc(100%-60px)] overflow-y-auto">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <span className="ml-2">Loading action items...</span>
          </div>
        ) : (
          <>
            {addingItem && (
              <div className="flex items-center mb-3">
                <Input
                  value={newActionItem}
                  onChange={(e) => setNewActionItem(e.target.value)}
                  placeholder="Enter new action item..."
                  className="flex-1 mr-2"
                  onKeyDown={handleKeyDown}
                  autoFocus
                />
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={() => setAddingItem(false)}
                  className="mr-1"
                >
                  <X className="h-4 w-4" />
                </Button>
                <Button 
                  size="sm" 
                  onClick={() => {
                    if (newActionItem.trim()) {
                      addActionItem.mutate(newActionItem);
                    }
                  }}
                  disabled={!newActionItem.trim() || addActionItem.isPending}
                >
                  {addActionItem.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Add"}
                </Button>
              </div>
            )}
            
            {actionItems.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No action items found
              </div>
            ) : (
              <ul className="space-y-2">
                {actionItems.map((item) => (
                  <li key={item.id} className="flex items-start group">
                    <Checkbox
                      id={`action-item-${item.id}`}
                      checked={item.completed}
                      onCheckedChange={() => toggleActionItem.mutate(item)}
                      className="mt-1 mr-2"
                    />
                    <label 
                      htmlFor={`action-item-${item.id}`}
                      className={`flex-1 cursor-pointer ${item.completed ? 'line-through text-gray-500' : ''}`}
                    >
                      {item.text}
                    </label>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => deleteActionItem.mutate(item.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default ActionItemsList;
