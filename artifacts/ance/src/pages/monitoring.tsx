import { useGetPerformanceReport, useGetDashboardTraffic, useListDevices } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Server, Cpu, HardDrive, Network, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Monitoring() {
  const { data: traffic, isLoading: trafficLoading } = useGetDashboardTraffic();
  const { data: devices, isLoading: devicesLoading } = useListDevices();
  const { data: perfReport, isLoading: perfLoading } = useGetPerformanceReport({ period: '24h' });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold font-mono tracking-tight text-white uppercase">Network Monitoring</h1>
        <p className="text-sm text-muted-foreground font-mono mt-1">Deep packet inspection and performance metrics.</p>
      </div>

      {/* Performance Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-mono text-muted-foreground uppercase tracking-wider">Avg Response</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-white">12<span className="text-sm text-muted-foreground ml-1">ms</span></div>
            <p className="text-xs text-success font-mono mt-1">↓ 2ms from last hour</p>
          </CardContent>
        </Card>
        
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-mono text-muted-foreground uppercase tracking-wider">Packet Loss</CardTitle>
            <WifiOff className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-white">0.01<span className="text-sm text-muted-foreground ml-1">%</span></div>
            <p className="text-xs text-muted-foreground font-mono mt-1">Within normal parameters</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-mono text-muted-foreground uppercase tracking-wider">Peak CPU Node</CardTitle>
            <Cpu className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-white">87<span className="text-sm text-muted-foreground ml-1">%</span></div>
            <p className="text-xs text-muted-foreground font-mono mt-1">db-cluster-02</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-mono text-muted-foreground uppercase tracking-wider">Active Tunnels</CardTitle>
            <Network className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-white">142</div>
            <p className="text-xs text-success font-mono mt-1">100% operational</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Traffic Chart */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground">Bandwidth Utilization</CardTitle>
          </CardHeader>
          <CardContent>
            {trafficLoading ? (
              <Skeleton className="h-[300px] w-full bg-card/30" />
            ) : traffic ? (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={traffic} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                    <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} fontFamily="var(--font-mono)" />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} fontFamily="var(--font-mono)" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Area type="monotone" dataKey="inbound" stroke="hsl(var(--chart-1))" fillOpacity={1} fill="url(#colorIn)" strokeWidth={2} />
                    <Area type="monotone" dataKey="outbound" stroke="hsl(var(--chart-2))" fillOpacity={1} fill="url(#colorOut)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* Historical Performance Chart */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground">Historical Resource Usage (24h)</CardTitle>
          </CardHeader>
          <CardContent>
            {perfLoading ? (
              <Skeleton className="h-[300px] w-full bg-card/30" />
            ) : perfReport?.dataPoints ? (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={perfReport.dataPoints} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} fontFamily="var(--font-mono)" />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} fontFamily="var(--font-mono)" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Line type="monotone" dataKey="cpuAvg" name="CPU Avg %" stroke="hsl(var(--chart-3))" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="ramAvg" name="RAM Avg %" stroke="hsl(var(--chart-4))" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      {/* Top Devices Table */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <Server className="w-4 h-4" /> Top Resource Consumers
          </CardTitle>
        </CardHeader>
        <CardContent>
          {devicesLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : devices ? (
            <div className="divide-y divide-border/50">
              {devices.slice(0, 5).map((device) => (
                <div key={device.id} className="py-3 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-mono text-sm font-medium text-white">{device.hostname}</span>
                    <span className="font-mono text-[0.65rem] uppercase text-muted-foreground">{device.ipAddress}</span>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="w-32">
                      <div className="flex justify-between items-end mb-1">
                        <span className="font-mono text-[0.65rem] text-muted-foreground uppercase">CPU</span>
                        <span className="font-mono text-[0.65rem] text-white">{device.cpuUsage || 0}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-muted overflow-hidden rounded-full">
                        <div className={cn("h-full", (device.cpuUsage || 0) > 80 ? "bg-destructive" : "bg-primary")} style={{ width: `${device.cpuUsage || 0}%` }}></div>
                      </div>
                    </div>
                    <div className="w-32 hidden sm:block">
                      <div className="flex justify-between items-end mb-1">
                        <span className="font-mono text-[0.65rem] text-muted-foreground uppercase">RAM</span>
                        <span className="font-mono text-[0.65rem] text-white">{device.ramUsage || 0}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-muted overflow-hidden rounded-full">
                        <div className={cn("h-full", (device.ramUsage || 0) > 80 ? "bg-warning" : "bg-primary")} style={{ width: `${device.ramUsage || 0}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
