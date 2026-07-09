import { useGetSecurityScore, useListSecurityEvents } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ShieldAlert, ShieldCheck, AlertOctagon, Target, Lock, Fingerprint } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const getSeverityColor = (severity: string) => {
  switch (severity) {
    case 'critical': return 'text-destructive bg-destructive/10 border-destructive/20';
    case 'high': return 'text-warning bg-warning/10 border-warning/20';
    case 'medium': return 'text-chart-2 bg-chart-2/10 border-chart-2/20';
    case 'low': return 'text-muted-foreground bg-muted/50 border-border/50';
    default: return 'text-primary bg-primary/10 border-primary/20';
  }
};

const getSeverityDot = (severity: string) => {
  switch (severity) {
    case 'critical': return 'bg-destructive';
    case 'high': return 'bg-warning';
    case 'medium': return 'bg-chart-2';
    default: return 'bg-muted-foreground';
  }
};

export default function Security() {
  const { data: scoreData, isLoading: scoreLoading } = useGetSecurityScore();
  const { data: events, isLoading: eventsLoading } = useListSecurityEvents({ limit: 20 });

  const pieData = [
    { name: 'Critical', value: events?.filter(e => e.severity === 'critical').length || 0, color: 'hsl(var(--destructive))' },
    { name: 'High', value: events?.filter(e => e.severity === 'high').length || 0, color: 'hsl(var(--warning))' },
    { name: 'Medium', value: events?.filter(e => e.severity === 'medium').length || 0, color: 'hsl(var(--chart-2))' },
    { name: 'Low', value: events?.filter(e => e.severity === 'low').length || 0, color: 'hsl(var(--muted-foreground))' },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold font-mono tracking-tight text-white uppercase">Security Center</h1>
        <p className="text-sm text-muted-foreground font-mono mt-1">Threat analysis and vulnerability management.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Security Score Card */}
        <Card className="bg-card/50 backdrop-blur border-border/50 flex flex-col">
          <CardHeader>
            <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground">Overall Security Posture</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col items-center justify-center py-6">
            {scoreLoading ? (
              <Skeleton className="h-40 w-40 rounded-full" />
            ) : scoreData ? (
              <>
                <div className="relative w-48 h-48 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="96" cy="96" r="88" className="stroke-muted/30" strokeWidth="12" fill="none" />
                    <circle 
                      cx="96" cy="96" r="88" 
                      className={cn(
                        "transition-all duration-1000 ease-out",
                        scoreData.score >= 90 ? "stroke-success" : scoreData.score >= 70 ? "stroke-warning" : "stroke-destructive"
                      )} 
                      strokeWidth="12" 
                      fill="none" 
                      strokeDasharray={2 * Math.PI * 88}
                      strokeDashoffset={2 * Math.PI * 88 * (1 - scoreData.score / 100)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className={cn(
                      "text-5xl font-bold font-mono",
                      scoreData.score >= 90 ? "text-success" : scoreData.score >= 70 ? "text-warning" : "text-destructive"
                    )}>
                      {scoreData.score}
                    </span>
                    <span className="text-xs text-muted-foreground font-mono uppercase tracking-widest mt-1">Score</span>
                  </div>
                </div>
                <div className="mt-8 w-full space-y-4">
                  <div className="flex justify-between text-xs font-mono text-muted-foreground uppercase border-b border-border/50 pb-2">
                    <span>Grade</span>
                    <span className="text-white font-bold">{scoreData.grade}</span>
                  </div>
                  <div className="flex justify-between text-xs font-mono text-muted-foreground uppercase border-b border-border/50 pb-2">
                    <span>Open Vulnerabilities</span>
                    <span className="text-white font-bold">{scoreData.issues.length}</span>
                  </div>
                </div>
              </>
            ) : null}
          </CardContent>
        </Card>

        {/* Threat Distribution & Key Issues */}
        <div className="col-span-1 lg:col-span-2 space-y-6 flex flex-col">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
            <Card className="bg-card/50 backdrop-blur border-border/50">
              <CardHeader>
                <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground">Threat Distribution</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-center h-48">
                {eventsLoading ? (
                  <Skeleton className="h-32 w-32 rounded-full" />
                ) : pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}
                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-muted-foreground font-mono text-sm">No threats detected</div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur border-border/50">
              <CardHeader>
                <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Target className="w-4 h-4" /> Top Vulnerabilities
                </CardTitle>
              </CardHeader>
              <CardContent>
                {scoreLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ) : scoreData?.issues && scoreData.issues.length > 0 ? (
                  <div className="space-y-4">
                    {scoreData.issues.slice(0, 3).map(issue => (
                      <div key={issue.id} className="flex justify-between items-start gap-4">
                        <div>
                          <p className="text-sm text-white font-mono leading-tight">{issue.title}</p>
                          <p className="text-[0.65rem] text-muted-foreground font-mono uppercase mt-1">Impact: {issue.impact}/100 • {issue.deviceCount} Devices</p>
                        </div>
                        <Badge variant="outline" className={cn("font-mono text-[0.65rem] uppercase shrink-0 px-2 py-0.5", getSeverityColor(issue.severity))}>
                          {issue.severity}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-muted-foreground font-mono text-sm h-full flex items-center">No vulnerabilities found</div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Recent Security Events Table */}
      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <Lock className="w-4 h-4" /> Recent Security Events
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-background/50">
                <TableRow className="border-border/50">
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Timestamp</TableHead>
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Severity</TableHead>
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Type</TableHead>
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Source</TableHead>
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Target</TableHead>
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {eventsLoading ? (
                  Array.from({length: 5}).map((_, i) => (
                    <TableRow key={i} className="border-border/50">
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                    </TableRow>
                  ))
                ) : events && events.length > 0 ? (
                  events.map((evt) => (
                    <TableRow key={evt.id} className="border-border/50 hover:bg-muted/20">
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {new Date(evt.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className={cn("w-2 h-2 rounded-full", getSeverityDot(evt.severity))} />
                          <span className="font-mono text-[0.65rem] uppercase tracking-wider text-white">{evt.severity}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm text-white font-medium">{evt.type}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{evt.source}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{evt.destination || 'N/A'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn(
                          "font-mono text-[0.65rem] uppercase tracking-wider", 
                          evt.blocked ? "text-success border-success/30 bg-success/10" : "text-destructive border-destructive/30 bg-destructive/10"
                        )}>
                          {evt.blocked ? 'Blocked' : 'Allowed'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground font-mono text-sm">
                      No security events recorded
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
