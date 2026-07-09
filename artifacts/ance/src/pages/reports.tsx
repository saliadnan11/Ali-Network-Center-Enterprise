import { useState } from 'react';
import { useGetPerformanceReport, useGetReportSummary } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { BarChart3, Activity, Server, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GetPerformanceReportPeriod } from '@workspace/api-client-react';

export default function Reports() {
  const [period, setPeriod] = useState<GetPerformanceReportPeriod>('30d');
  
  const { data: summary, isLoading: summaryLoading } = useGetReportSummary();
  const { data: report, isLoading: reportLoading } = useGetPerformanceReport({ period });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight text-white uppercase">Reports & Analytics</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">Aggregated operational metrics and SLA tracking.</p>
        </div>
        <div className="flex border border-border/50 rounded-md p-1 bg-background/50 backdrop-blur">
          {(['1h', '24h', '7d', '30d', '90d'] as GetPerformanceReportPeriod[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={cn(
                "px-3 py-1.5 font-mono text-xs uppercase tracking-wider rounded transition-colors",
                period === p 
                  ? "bg-primary text-primary-foreground font-bold" 
                  : "text-muted-foreground hover:text-white hover:bg-muted/20"
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-mono text-muted-foreground uppercase tracking-wider">System Availability</CardTitle>
            <Activity className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            {summaryLoading ? <Skeleton className="h-8 w-20" /> : (
              <>
                <div className="text-2xl font-bold font-mono text-white">{summary?.availability}%</div>
                <p className="text-[0.65rem] text-muted-foreground font-mono uppercase mt-1">Global SLA Target: 99.9%</p>
              </>
            )}
          </CardContent>
        </Card>
        
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-mono text-muted-foreground uppercase tracking-wider">Avg Health Score</CardTitle>
            <ShieldCheck className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {summaryLoading ? <Skeleton className="h-8 w-20" /> : (
              <>
                <div className="text-2xl font-bold font-mono text-white">{summary?.avgHealthScore}%</div>
                <p className="text-[0.65rem] text-muted-foreground font-mono uppercase mt-1">Across {summary?.totalDevices} devices</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-mono text-muted-foreground uppercase tracking-wider">Resolved Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            {summaryLoading ? <Skeleton className="h-8 w-20" /> : (
              <>
                <div className="text-2xl font-bold font-mono text-white">{summary?.resolvedAlerts}</div>
                <p className="text-[0.65rem] text-muted-foreground font-mono uppercase mt-1">Of {summary?.totalAlerts} total events</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-mono text-muted-foreground uppercase tracking-wider">MTTR</CardTitle>
            <Clock className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            {summaryLoading ? <Skeleton className="h-8 w-20" /> : (
              <>
                <div className="text-2xl font-bold font-mono text-white">{summary?.mttr}<span className="text-sm text-muted-foreground ml-1">hrs</span></div>
                <p className="text-[0.65rem] text-muted-foreground font-mono uppercase mt-1">Mean time to resolution</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Main Charts */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader className="border-b border-border/50">
          <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <BarChart3 className="w-4 h-4" /> Resource Utilization Trends
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {reportLoading ? (
            <Skeleton className="h-[400px] w-full bg-card/30" />
          ) : report?.dataPoints && report.dataPoints.length > 0 ? (
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={report.dataPoints} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis 
                    dataKey="time" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false} 
                    fontFamily="var(--font-mono)" 
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false} 
                    fontFamily="var(--font-mono)" 
                    tickFormatter={(val) => `${val}%`}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Line type="monotone" dataKey="cpuAvg" name="CPU Avg" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                  <Line type="monotone" dataKey="ramAvg" name="RAM Avg" stroke="hsl(var(--warning))" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[400px] flex items-center justify-center text-muted-foreground font-mono text-sm">
              Insufficient data for selected period
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-card/50 border-border/50">
        <CardHeader className="border-b border-border/50">
          <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <Server className="w-4 h-4" /> Incident Volume
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {reportLoading ? (
            <Skeleton className="h-[300px] w-full bg-card/30" />
          ) : report?.dataPoints && report.dataPoints.length > 0 ? (
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={report.dataPoints} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis 
                    dataKey="time" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false} 
                    fontFamily="var(--font-mono)" 
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false} 
                    fontFamily="var(--font-mono)" 
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Area type="step" dataKey="alertCount" name="Alerts" stroke="hsl(var(--destructive))" fill="url(#colorAlerts)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground font-mono text-sm">
              Insufficient data for selected period
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
