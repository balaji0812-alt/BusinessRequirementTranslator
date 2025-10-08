import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function Analytics() {
  const { data: utilizationStats } = useQuery({
    queryKey: ["/api/analytics/utilization"],
  });

  const { data: peakHours = [] } = useQuery({
    queryKey: ["/api/analytics/peak-hours"],
  });

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Utilization Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 bg-slate-50 rounded-lg flex items-center justify-center">
            <div className="text-center text-slate-500">
              <div className="text-4xl mb-2">📈</div>
              <p>Utilization Chart</p>
              <p className="text-sm">(Chart.js integration available)</p>
              {utilizationStats && (
                <div className="mt-4 space-y-2">
                  <div className="text-2xl font-bold text-blue-600">
                    {utilizationStats.utilizationRate.toFixed(1)}%
                  </div>
                  <div className="text-sm text-slate-600">Current Utilization</div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Peak Hours</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {peakHours.map((hour: any, index: number) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-slate-700">{hour.hour}</span>
                <div className="flex items-center space-x-2">
                  <Progress 
                    value={hour.utilizationRate} 
                    className="w-24"
                  />
                  <span className="text-sm text-slate-500 w-10 text-right">
                    {hour.utilizationRate}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </>
  );
}
