import { useListAuditLogs } from '@workspace/api-client-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Activity, User, Monitor, ChevronRight } from 'lucide-react';

export default function Logs() {
  const { data: logs, isLoading } = useListAuditLogs({ limit: 50 });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold font-mono tracking-tight text-white uppercase">Audit Logs</h1>
        <p className="text-sm text-muted-foreground font-mono mt-1">Immutable record of system changes and access.</p>
      </div>

      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-6">
              {Array.from({length: 8}).map((_, i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="w-12 h-4" />
                  <Skeleton className="w-full h-4" />
                </div>
              ))}
            </div>
          ) : logs && logs.length > 0 ? (
            <div className="divide-y divide-border/50">
              {logs.map(log => (
                <div key={log.id} className="p-4 flex flex-col sm:flex-row gap-2 sm:gap-6 hover:bg-muted/10 transition-colors">
                  <div className="shrink-0 w-32 font-mono text-xs text-muted-foreground flex items-center">
                    {new Date(log.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center flex-wrap gap-2 text-sm font-mono">
                      <span className="font-bold text-white uppercase">{log.action}</span>
                      <ChevronRight className="w-3 h-3 text-muted-foreground" />
                      <span className="text-primary flex items-center gap-1">
                        <User className="w-3 h-3" /> {log.userName || log.userEmail || log.userId}
                      </span>
                      {log.resourceType && (
                        <>
                          <ChevronRight className="w-3 h-3 text-muted-foreground" />
                          <span className="text-chart-4 flex items-center gap-1">
                            <Monitor className="w-3 h-3" /> {log.resourceType}
                          </span>
                        </>
                      )}
                    </div>
                    {log.details && (
                      <p className="text-xs font-mono text-muted-foreground mt-1 truncate">
                        {log.details}
                      </p>
                    )}
                  </div>
                  
                  {log.ipAddress && (
                    <div className="shrink-0 font-mono text-[0.65rem] text-muted-foreground/60 border border-border/50 px-2 py-1 rounded bg-background/30 self-start">
                      {log.ipAddress}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center font-mono text-muted-foreground">
              No audit logs found.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
