import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

export default function Navigation() {
  const { user } = useAuth();

  return (
    <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0">
              <h1 className="text-xl font-bold text-slate-900">Hexaware Seat Management</h1>
            </div>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <a href="#dashboard" className="text-blue-600 font-medium px-3 py-2 rounded-md text-sm">
                  Dashboard
                </a>
                <a href="#booking" className="text-slate-500 hover:text-slate-700 px-3 py-2 rounded-md text-sm">
                  Book Seat
                </a>
                <a href="#analytics" className="text-slate-500 hover:text-slate-700 px-3 py-2 rounded-md text-sm">
                  Analytics
                </a>
                <a href="#feedback" className="text-slate-500 hover:text-slate-700 px-3 py-2 rounded-md text-sm">
                  Feedback
                </a>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-2 text-sm text-slate-600">
              <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
              <span>Live Updates</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-sm text-slate-700">
                {user?.firstName || user?.email || 'User'}
              </span>
              {user?.profileImageUrl && (
                <img 
                  className="h-8 w-8 rounded-full object-cover" 
                  src={user.profileImageUrl} 
                  alt="User profile" 
                />
              )}
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.href = '/api/logout'}
              >
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
