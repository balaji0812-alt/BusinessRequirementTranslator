import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Users, BarChart3, Wifi } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-bold text-slate-900">Hexaware Seat Management</h1>
            <Button onClick={() => window.location.href = '/api/login'}>
              Sign In
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-slate-900 sm:text-5xl md:text-6xl">
            Smart Seat Management
            <span className="block text-blue-600">for Modern Workspaces</span>
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-xl text-slate-600">
            Optimize your workspace utilization with real-time seat booking, 
            occupancy tracking, and intelligent analytics for Hexaware Chennai campus.
          </p>
          <div className="mt-10">
            <Button 
              size="lg" 
              className="text-lg px-8 py-3"
              onClick={() => window.location.href = '/api/login'}
            >
              Get Started
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Building2 className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle>Real-time Booking</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Book seats instantly with live availability updates and interactive floor plans.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle>Occupancy Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Monitor seat utilization with IoT sensors and automated status updates.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-purple-600" />
              </div>
              <CardTitle>Analytics Dashboard</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Gain insights into usage patterns and optimize space allocation.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Wifi className="h-6 w-6 text-orange-600" />
              </div>
              <CardTitle>IoT Integration</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Connected sensors provide accurate, real-time occupancy data.
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* Stats Section */}
        <div className="mt-20 bg-white rounded-lg shadow-sm p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600">2,500</div>
              <div className="text-slate-600">Total Seats</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600">74%</div>
              <div className="text-slate-600">Average Utilization</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-600">25%</div>
              <div className="text-slate-600">Cost Reduction</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
