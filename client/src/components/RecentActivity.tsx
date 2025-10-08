import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";

export default function RecentActivity() {
  const { data: activities = [] } = useQuery({
    queryKey: ["/api/activity/recent"],
  });

  const getActivityIcon = (action: string) => {
    switch (action) {
      case 'booked':
        return { icon: '✅', color: 'text-green-600', bg: 'bg-green-100' };
      case 'cancelled':
        return { icon: '❌', color: 'text-red-600', bg: 'bg-red-100' };
      case 'checked_in':
        return { icon: '👤', color: 'text-blue-600', bg: 'bg-blue-100' };
      case 'checked_out':
        return { icon: '👋', color: 'text-purple-600', bg: 'bg-purple-100' };
      default:
        return { icon: '📝', color: 'text-gray-600', bg: 'bg-gray-100' };
    }
  };

  const getActivityText = (activity: any) => {
    const userName = activity.user?.firstName || activity.user?.email || 'User';
    switch (activity.action) {
      case 'booked':
        return `${userName} booked Seat ${activity.seatNumber}`;
      case 'cancelled':
        return `${userName} cancelled Seat ${activity.seatNumber}`;
      case 'checked_in':
        return `${userName} checked in to Seat ${activity.seatNumber}`;
      case 'checked_out':
        return `${userName} checked out from Seat ${activity.seatNumber}`;
      default:
        return `${userName} performed action on Seat ${activity.seatNumber}`;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.length === 0 ? (
            <p className="text-slate-500 text-center py-4">No recent activity</p>
          ) : (
            activities.map((activity: any) => {
              const { icon, color, bg } = getActivityIcon(activity.action);
              return (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className={`flex-shrink-0 w-8 h-8 ${bg} rounded-full flex items-center justify-center`}>
                    <span className={`text-sm ${color}`}>{icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-900">{getActivityText(activity)}</p>
                    <p className="text-xs text-slate-500">
                      {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
