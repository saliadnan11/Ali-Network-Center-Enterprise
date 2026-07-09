import { useState } from 'react';
import { useListAlerts, useUpdateAlert, getListAlertsQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Bell, Check, Clock, AlertTriangle, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AlertStatus } from '@workspace/api-client-react';

const getSeverityStyles = (severity: string) => {
  switch (severity) {
    case 'critical': return { icon: ShieldAlert, color: 'text-destructive', bg: 'bg-destructive/10 border-destructive/20' };
    case 'high': return { icon: AlertTriangle, color: 'text-warning', bg: 'bg-warning/10 border-warning/20' };
    case 'medium': return { icon: Bell, color: 'text-chart-2', bg: 'bg-chart-2/10 border-chart-2/20' };
    case 'low': return { icon: Bell, color: 'text-primary', bg: 'bg-primary/10 border-primary/20' };
    default: return { icon: Bell, color: 'text-muted-foreground', bg: 'bg-muted/50 border-border/50' };
  }
};

export default function Alerts() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'acknowledged' | 'resolved'>('active');
  
  const { data: alerts, isLoading } = useListAlerts();
  
  const filteredAlerts = alerts?.filter(a => activeTab === 'all' || a.status === activeTab) || [];

  const updateAlert = useUpdateAlert({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey() });
      }
    }
  });

  const handleAction = (id: string, newStatus: AlertStatus) => {
    updateAlert.mutate({ id, data: { status: newStatus } });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight text-white uppercase">Alerts</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">System notifications and incident tracking.</p>
        </div>
      </div>

      <div className="flex border-b border-border/50 space-x-6 overflow-x-auto custom-scrollbar">
        {(['all', 'active', 'acknowledged', 'resolved'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "pb-3 font-mono text-sm uppercase tracking-wider whitespace-nowrap transition-colors border-b-2",
              activeTab === tab 
                ? "border-primary text-primary" 
                : "border-transparent text-muted-foreground hover:text-white"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {isLoading ? (
          Array.from({length: 4}).map((_, i) => (
            <Card key={i} className="bg-card/30 border-border/50">
              <CardContent className="p-4 flex items-center gap-4">
                <Skeleton className="w-10 h-10 rounded" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : filteredAlerts.length > 0 ? (
          filteredAlerts.map(alert => {
            const styles = getSeverityStyles(alert.severity);
            const Icon = styles.icon;
            
            return (
              <Card key={alert.id} className="bg-card/50 backdrop-blur border-border/50 hover:bg-card/80 transition-colors">
                <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className={cn("w-10 h-10 rounded shrink-0 flex items-center justify-center border", styles.bg)}>
                    <Icon className={cn("w-5 h-5", styles.color)} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-mono font-medium text-white truncate">{alert.title}</h3>
                      <Badge variant="outline" className={cn("font-mono text-[0.6rem] uppercase px-1.5 py-0", styles.bg, styles.color)}>
                        {alert.severity}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-[0.6rem] uppercase px-1.5 py-0 border-border/50 text-muted-foreground">
                        {alert.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground font-sans line-clamp-2 sm:line-clamp-1">{alert.message}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs font-mono text-muted-foreground/80">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(alert.createdAt).toLocaleString()}
                      </span>
                      {alert.deviceName && (
                        <span>Source: {alert.deviceName}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex sm:flex-col gap-2 shrink-0 w-full sm:w-auto mt-4 sm:mt-0">
                    {alert.status === 'active' && (
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="w-full sm:w-auto font-mono text-xs uppercase border-primary/30 text-primary hover:bg-primary/10"
                        onClick={() => handleAction(alert.id, 'acknowledged')}
                        disabled={updateAlert.isPending}
                      >
                        Acknowledge
                      </Button>
                    )}
                    {(alert.status === 'active' || alert.status === 'acknowledged') && (
                      <Button 
                        size="sm" 
                        variant="default"
                        className="w-full sm:w-auto font-mono text-xs uppercase bg-success text-success-foreground hover:bg-success/90"
                        onClick={() => handleAction(alert.id, 'resolved')}
                        disabled={updateAlert.isPending}
                      >
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Resolve
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        ) : (
          <div className="py-12 text-center border border-dashed border-border/50 rounded-lg">
            <Check className="w-8 h-8 text-muted-foreground/50 mx-auto mb-3" />
            <h3 className="font-mono text-white mb-1">No alerts found</h3>
            <p className="text-sm font-mono text-muted-foreground">All systems operational in this view.</p>
          </div>
        )}
      </div>
    </div>
  );
}
