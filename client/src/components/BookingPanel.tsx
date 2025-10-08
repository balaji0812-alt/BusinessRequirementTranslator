import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Seat {
  id: number;
  seatNumber: string;
  zone: string;
  status: string;
}

export default function BookingPanel() {
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState("9:00-18:00");
  const [duration, setDuration] = useState("full");
  
  const { toast } = useToast();

  const { data: userBookings = [] } = useQuery<any[]>({
    queryKey: ["/api/bookings/user"],
  });

  const bookingMutation = useMutation({
    mutationFn: async (bookingData: any) => {
      const response = await apiRequest("POST", "/api/bookings", bookingData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Booking Confirmed",
        description: "Your seat has been successfully booked",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/seats"] });
      setSelectedSeat(null);
    },
    onError: () => {
      toast({
        title: "Booking Failed",
        description: "Please try again or select a different seat",
        variant: "destructive",
      });
    },
  });

  const cancelBookingMutation = useMutation({
    mutationFn: async (bookingId: number) => {
      const response = await apiRequest("PATCH", `/api/bookings/${bookingId}/cancel`, {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Booking Cancelled",
        description: "Your booking has been cancelled",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/seats"] });
    },
    onError: () => {
      toast({
        title: "Cancellation Failed",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    const handleSeatSelection = (event: CustomEvent) => {
      setSelectedSeat(event.detail);
    };

    window.addEventListener('selectSeat' as any, handleSeatSelection);
    return () => {
      window.removeEventListener('selectSeat' as any, handleSeatSelection);
    };
  }, []);

  const handleBooking = () => {
    if (!selectedSeat) {
      toast({
        title: "No Seat Selected",
        description: "Please select a seat first",
        variant: "destructive",
      });
      return;
    }

    const [startTime, endTime] = timeSlot.split('-');
    
    bookingMutation.mutate({
      seatId: selectedSeat.id,
      bookingDate,
      startTime,
      endTime,
    });
  };

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle>Quick Book</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label className="text-sm font-medium text-slate-700">Selected Seat</Label>
          <div className="p-3 bg-slate-50 rounded-lg border text-center mt-2">
            {selectedSeat ? (
              <div>
                <span className="font-medium text-slate-900">
                  Seat {selectedSeat.seatNumber}
                </span>
                <p className="text-xs text-slate-500 mt-1">{selectedSeat.zone}</p>
              </div>
            ) : (
              <span className="text-slate-500">Click a green seat to select</span>
            )}
          </div>
        </div>

        <div>
          <Label htmlFor="booking-date" className="text-sm font-medium text-slate-700">
            Date
          </Label>
          <Input
            id="booking-date"
            type="date"
            value={bookingDate}
            onChange={(e) => setBookingDate(e.target.value)}
            className="mt-2"
          />
        </div>

        <div>
          <Label className="text-sm font-medium text-slate-700">Time Slot</Label>
          <Select value={timeSlot} onValueChange={setTimeSlot}>
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="9:00-18:00">9:00 AM - 6:00 PM</SelectItem>
              <SelectItem value="10:00-19:00">10:00 AM - 7:00 PM</SelectItem>
              <SelectItem value="11:00-20:00">11:00 AM - 8:00 PM</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-sm font-medium text-slate-700">Duration</Label>
          <Select value={duration} onValueChange={setDuration}>
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="full">Full Day</SelectItem>
              <SelectItem value="morning">Half Day (Morning)</SelectItem>
              <SelectItem value="afternoon">Half Day (Afternoon)</SelectItem>
              <SelectItem value="custom">Custom</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button 
          className="w-full" 
          onClick={handleBooking}
          disabled={!selectedSeat || bookingMutation.isPending}
        >
          {bookingMutation.isPending ? "Booking..." : "Book Seat"}
        </Button>

        <div className="pt-6 border-t border-slate-200">
          <h4 className="text-sm font-medium text-slate-700 mb-3">My Current Bookings</h4>
          <div className="space-y-2">
            {(!userBookings || userBookings.length === 0) ? (
              <p className="text-sm text-slate-500">No active bookings</p>
            ) : (
              userBookings.slice(0, 3).map((booking: any) => (
                <div key={booking.id} className="flex items-center justify-between p-2 bg-slate-50 rounded text-sm">
                  <span className="font-medium">Seat {booking.seatNumber}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-slate-500">{booking.bookingDate}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => cancelBookingMutation.mutate(booking.id)}
                      disabled={cancelBookingMutation.isPending}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
