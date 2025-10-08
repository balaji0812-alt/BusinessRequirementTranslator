import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface Seat {
  id: number;
  seatNumber: string;
  zone: string;
  status: string;
  amenities: any;
}

export default function SeatMap() {
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const { data: seats = [], refetch } = useQuery({
    queryKey: ["/api/seats"],
  });

  useEffect(() => {
    // Listen for WebSocket updates
    const handleWebSocketMessage = (event: MessageEvent) => {
      const data = JSON.parse(event.data);
      if (data.type === 'seat_status_update') {
        refetch();
      }
    };

    // Connect to WebSocket if available
    if (window.ws) {
      window.ws.addEventListener('message', handleWebSocketMessage);
    }

    return () => {
      if (window.ws) {
        window.ws.removeEventListener('message', handleWebSocketMessage);
      }
    };
  }, [refetch]);

  const handleSeatClick = (seat: Seat) => {
    if (seat.status === 'available') {
      setSelectedSeat(seat);
      setModalOpen(true);
      // Immediately notify booking panel
      window.dispatchEvent(new CustomEvent('selectSeat', { detail: seat }));
    }
  };

  const getSeatColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-500 hover:bg-green-600 cursor-pointer';
      case 'occupied':
        return 'bg-red-500';
      case 'reserved':
        return 'bg-orange-500';
      case 'maintenance':
        return 'bg-gray-500';
      default:
        return 'bg-gray-300';
    }
  };

  // Group seats by zone
  const seatsByZone = seats.reduce((acc: any, seat: Seat) => {
    if (!acc[seat.zone]) {
      acc[seat.zone] = [];
    }
    acc[seat.zone].push(seat);
    return acc;
  }, {});

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-slate-900">Floor Plan - Level 3</h3>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded"></div>
              <span className="text-slate-600">Available</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded"></div>
              <span className="text-slate-600">Occupied</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-orange-500 rounded"></div>
              <span className="text-slate-600">Reserved</span>
            </div>
          </div>
        </div>
        
        <div className="relative bg-slate-50 rounded-lg p-4 min-h-96">
          {/* Conference Rooms */}
          <div className="absolute top-4 left-4 right-4 h-16 bg-slate-200 rounded flex items-center justify-center text-slate-600 font-medium">
            Conference Rooms A-D
          </div>
          
          {/* Workstation Areas */}
          <div className="grid grid-cols-12 gap-2 mt-24">
            {Object.entries(seatsByZone).map(([zone, zoneSeats]: [string, any]) => (
              <div key={zone} className="col-span-3 bg-white rounded p-2">
                <p className="text-xs text-slate-500 mb-2 text-center">{zone}</p>
                <div className="grid grid-cols-4 gap-1">
                  {zoneSeats.slice(0, 8).map((seat: Seat) => (
                    <div
                      key={seat.id}
                      className={`w-6 h-6 rounded transition-colors ${getSeatColor(seat.status)}`}
                      onClick={() => handleSeatClick(seat)}
                      title={`Seat ${seat.seatNumber} - ${seat.status}`}
                    />
                  ))}
                </div>
              </div>
            ))}
            
            {/* Corridor */}
            <div className="col-span-2 flex items-center justify-center">
              <div className="w-full h-2 bg-slate-300 rounded"></div>
            </div>
          </div>

          {/* Facilities */}
          <div className="absolute bottom-4 left-4 right-4 h-12 bg-slate-200 rounded flex items-center justify-around text-slate-600 text-sm">
            <span>🚻 Restrooms</span>
            <span>☕ Pantry</span>
            <span>🖨️ Print Station</span>
          </div>
        </div>
      </div>

      {/* Seat Details Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Seat Details</DialogTitle>
          </DialogHeader>
          {selectedSeat && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-500 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <span className="text-white text-2xl">🪑</span>
                </div>
                <h4 className="text-xl font-semibold text-slate-900">
                  Seat {selectedSeat.seatNumber}
                </h4>
                <p className="text-slate-500">{selectedSeat.zone} Section</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-center p-3 bg-slate-50 rounded">
                  <div className="text-slate-400 mb-1">🖥️</div>
                  <p className="text-slate-600">Monitor</p>
                  <p className="font-medium text-slate-900">27" 4K</p>
                </div>
                <div className="text-center p-3 bg-slate-50 rounded">
                  <div className="text-slate-400 mb-1">🔌</div>
                  <p className="text-slate-600">Power</p>
                  <p className="font-medium text-slate-900">Available</p>
                </div>
                <div className="text-center p-3 bg-slate-50 rounded">
                  <div className="text-slate-400 mb-1">🌐</div>
                  <p className="text-slate-600">Network</p>
                  <p className="font-medium text-slate-900">Ethernet</p>
                </div>
                <div className="text-center p-3 bg-slate-50 rounded">
                  <div className="text-slate-400 mb-1">📞</div>
                  <p className="text-slate-600">Phone</p>
                  <p className="font-medium text-slate-900">Extension</p>
                </div>
              </div>
              
              <div className="flex space-x-3">
                <Button 
                  className="flex-1"
                  onClick={() => {
                    // This would trigger the booking panel to select this seat
                    window.dispatchEvent(new CustomEvent('selectSeat', { detail: selectedSeat }));
                    setModalOpen(false);
                  }}
                >
                  Book This Seat
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
