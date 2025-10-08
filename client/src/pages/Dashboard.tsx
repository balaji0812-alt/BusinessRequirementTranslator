import { useEffect } from "react";
import Navigation from "@/components/Navigation";
import SeatMap from "@/components/SeatMap";
import BookingPanel from "@/components/BookingPanel";
import Analytics from "@/components/Analytics";
import FeedbackForm from "@/components/FeedbackForm";
import RecentActivity from "@/components/RecentActivity";
import { useQuery } from "@tanstack/react-query";
import { connectWebSocket } from "@/lib/websocket";

export default function Dashboard() {
  const { data: utilizationStats } = useQuery({
    queryKey: ["/api/analytics/utilization"],
  });

  useEffect(() => {
    // Connect to WebSocket for real-time updates
    const ws = connectWebSocket();
    
    return () => {
      ws.close();
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Overview */}
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Metric Cards */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                    <span className="text-slate-600">🪑</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-600">Total Seats</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {utilizationStats?.totalSeats || 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-green-600">✓</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-600">Available</p>
                  <p className="text-2xl font-bold text-green-600">
                    {utilizationStats?.availableSeats || 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                    <span className="text-red-600">👤</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-600">Occupied</p>
                  <p className="text-2xl font-bold text-red-600">
                    {utilizationStats?.occupiedSeats || 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600">📊</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-600">Utilization</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {utilizationStats?.utilizationRate.toFixed(1) || 0}%
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Seat Map */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            <div className="lg:col-span-2">
              <SeatMap />
            </div>
            <div className="lg:col-span-1">
              <BookingPanel />
            </div>
          </div>

          {/* Analytics Dashboard */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <Analytics />
          </div>

          {/* Recent Activity & Feedback */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <RecentActivity />
            <FeedbackForm />
          </div>
        </div>

        {/* IoT Sensor Status */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 mt-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-slate-900">IoT Sensor Network Status</h3>
            <div className="flex items-center space-x-2 text-sm text-green-600">
              <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
              <span>All Systems Operational</span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {['Zone A', 'Zone B', 'Zone C', 'Zone D', 'Maintenance'].map((zone, index) => (
              <div key={zone} className="bg-slate-50 rounded-lg p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    zone === 'Maintenance' ? 'text-red-600' : 
                    zone === 'Zone C' ? 'text-orange-600' : 'text-green-600'
                  }`}>
                    📡
                  </div>
                </div>
                <h4 className="font-medium text-slate-900">{zone}</h4>
                <p className="text-sm text-slate-500">
                  {zone === 'Maintenance' ? '3 sensors' : `${18 + index * 2} sensors`}
                </p>
                <div className="mt-2 flex items-center justify-center space-x-1">
                  <div className={`w-2 h-2 rounded-full ${
                    zone === 'Maintenance' ? 'bg-red-600' : 
                    zone === 'Zone C' ? 'bg-orange-600' : 'bg-green-600'
                  }`}></div>
                  <span className={`text-xs ${
                    zone === 'Maintenance' ? 'text-red-600' : 
                    zone === 'Zone C' ? 'text-orange-600' : 'text-green-600'
                  }`}>
                    {zone === 'Maintenance' ? 'Offline' : 
                     zone === 'Zone C' ? 'Limited' : 'Online'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
