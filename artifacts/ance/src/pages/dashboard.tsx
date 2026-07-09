import { useGetDashboardStats, useGetDashboardActivity, useGetDashboardTraffic } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Server, ShieldAlert, Activity, Cpu, HardDrive, Network, Users, Ticket, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  description, 
  trend, 
  colorClass = "text-primary" 
}: { 
  title: string, 
  value: React.ReactNode, 
  icon: React.ElementType, 
  description?: string, 
  trend?: "up" | "down" | "neutral",
  colorClass?: string 
}) {
  return (
    <Card className="bg-card/50 backdrop-blur border-border/50 hover:border-border transition-colors">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-mono text-muted-foreground font-medium uppercase tracking-wider">{title}</CardTitle>
        <Icon className={cn("h-4 w-4", colorClass)} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-mono text-white">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1 font-mono">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: activity, isLoading: activityLoading } = useGetDashboardActivity();
  const { data: traffic, isLoading: trafficLoading } = useGetDashboardTraffic();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-bold font-mono tracking-tight text-white uppercase">System Overview</h1>
        <p className="text-sm text-muted-foreground font-mono mt-1">Live telemetry and operational status.</p>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {Array.from({length: 10}).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full bg-card/50" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <StatCard title="Health Score" value={`${stats.healthScore}%`} icon={Activity} colorClass={stats.healthScore > 90 ? "text-success" : "text-warning"} />
          <StatCard title="Security Score" value={`${stats.securityScore}/100`} icon={ShieldAlert} colorClass={stats.securityScore > 85 ? "text-success" : "text-destructive"} />
          <StatCard title="Devices Online" value={stats.devicesOnline} icon={CheckCircle2} colorClass="text-success" description={`${stats.devicesOffline} Offline • ${stats.devicesWarning} Warning`} />
          <StatCard title="Critical Alerts" value={stats.criticalAlerts} icon={AlertTriangle} colorClass="text-destructive" description={`${stats.activeAlerts} Total Active`} />
          <StatCard title="CPU Load Avg" value={`${stats.cpuUsage}%`} icon={Cpu} colorClass="text-primary" />
          <StatCard title="Memory Usage" value={`${stats.ramUsage}%`} icon={HardDrive} colorClass="text-primary" />
          <StatCard title="Net Inbound" value={`${stats.networkIn} Mbps`} icon={Network} colorClass="text-chart-1" />
          <StatCard title="Net Outbound" value={`${stats.networkOut} Mbps`} icon={Network} colorClass="text-chart-2" />
          <StatCard title="Active Users" value={stats.activeUsers} icon={Users} colorClass="text-muted-foreground" />
          <StatCard title="Open Tickets" value={stats.openTickets} icon={Ticket} colorClass="text-warning" />
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-1 lg:col-span-2 bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground">Network Traffic (Mbps)</CardTitle>
          </CardHeader>
          <CardContent>
            {trafficLoading ? (
              <Skeleton className="h-[300px] w-full bg-card/30" />
            ) : traffic ? (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={traffic} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorOut" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis 
                      dataKey="time" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false} 
                      fontFamily="var(--font-mono)"
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false}
                      tickFormatter={(value) => `${value}`}
                      fontFamily="var(--font-mono)"
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                      labelStyle={{ color: 'hsl(var(--muted-foreground))', marginBottom: '4px' }}
                    />
                    <Area type="monotone" dataKey="inbound" stroke="hsl(var(--chart-1))" fillOpacity={1} fill="url(#colorIn)" strokeWidth={2} />
                    <Area type="monotone" dataKey="outbound" stroke="hsl(var(--chart-2))" fillOpacity={1} fill="url(#colorOut)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground font-mono text-sm">No traffic data available</div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1 bg-card/50 border-border/50 flex flex-col">
          <CardHeader>
            <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground">Live Activity Feed</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto max-h-[300px] custom-scrollbar pr-2">
            {activityLoading ? (
              <div className="space-y-4">
                {Array.from({length: 5}).map((_, i) => (
                  <div key={i} className="flex gap-3">
                    <Skeleton className="w-2 h-2 rounded-full mt-2" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : activity && activity.length > 0 ? (
              <div className="space-y-4 relative before:absolute before:inset-0 before:ml-1.5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                {activity.map((item, idx) => (
                  <div key={item.id} className="relative flex items-start gap-4">
                    <div className={cn(
                      "absolute left-0 w-3 h-3 rounded-full border-2 border-background ring-2 ring-background mt-1",
                      item.severity === 'critical' ? 'bg-destructive' :
                      item.severity === 'warning' ? 'bg-warning' :
                      item.severity === 'success' ? 'bg-success' : 'bg-primary'
                    )}></div>
                    <div className="pl-6 w-full">
                      <div className="text-sm text-white font-medium">{item.message}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-mono text-muted-foreground">
                          {new Date(item.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}
                        </span>
                        {item.deviceName && (
                          <Badge variant="outline" className="text-[0.65rem] font-mono rounded-sm px-1.5 py-0 border-border/50 text-muted-foreground">
                            {item.deviceName}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground font-mono text-sm">No recent activity</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
