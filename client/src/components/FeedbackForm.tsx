import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Star } from "lucide-react";

export default function FeedbackForm() {
  const [category, setCategory] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  
  const { toast } = useToast();

  const feedbackMutation = useMutation({
    mutationFn: async (feedbackData: any) => {
      const response = await apiRequest("POST", "/api/feedback", feedbackData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Feedback Submitted",
        description: "Thank you for your feedback",
      });
      setCategory("");
      setRating(0);
      setComment("");
      queryClient.invalidateQueries({ queryKey: ["/api/feedback"] });
    },
    onError: () => {
      toast({
        title: "Submission Failed",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!category || !rating) {
      toast({
        title: "Missing Information",
        description: "Please select a category and rating",
        variant: "destructive",
      });
      return;
    }

    feedbackMutation.mutate({
      category,
      rating,
      comment,
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Submit Feedback</CardTitle>
          <div className="text-slate-400">💬</div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="text-sm font-medium text-slate-700">Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="seat-comfort">Seat Comfort</SelectItem>
                <SelectItem value="technical-issues">Technical Issues</SelectItem>
                <SelectItem value="booking-system">Booking System</SelectItem>
                <SelectItem value="facility-cleanliness">Facility Cleanliness</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label className="text-sm font-medium text-slate-700">Rating</Label>
            <div className="flex space-x-1 mt-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-5 h-5 cursor-pointer transition-colors ${
                    star <= rating 
                      ? 'fill-orange-400 text-orange-400' 
                      : 'text-slate-300 hover:text-orange-400'
                  }`}
                  onClick={() => setRating(star)}
                />
              ))}
            </div>
          </div>
          
          <div>
            <Label htmlFor="comment" className="text-sm font-medium text-slate-700">
              Comments
            </Label>
            <Textarea
              id="comment"
              rows={3}
              className="mt-2 resize-none"
              placeholder="Please share your feedback..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>
          
          <Button 
            type="submit" 
            className="w-full"
            disabled={feedbackMutation.isPending}
          >
            {feedbackMutation.isPending ? "Submitting..." : "Submit Feedback"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
