import { useState } from 'react';
import { useListSshSessions, useCreateSshSession, useDeleteSshSession, useListDevices, getListSshSessionsQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Terminal, X, Play, Clock, Server } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SshManager() {
  const queryClient = useQueryClient();
  const [isNewSessionOpen, setIsNewSessionOpen] = useState(false);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  
  const { data: sessions, isLoading: sessionsLoading } = useListSshSessions();
  const { data: devices, isLoading: devicesLoading } = useListDevices({ status: 'online' });

  const createSession = useCreateSshSession({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListSshSessionsQueryKey() });
        setIsNewSessionOpen(false);
        setSelectedDeviceId('');
      }
    }
  });

  const deleteSession = useDeleteSshSession({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListSshSessionsQueryKey() });
      }
    }
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeviceId) return;
    createSession.mutate({
      data: { deviceId: selectedDeviceId, port: 22 }
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-[calc(100vh-6rem)] flex flex-col">
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight text-white uppercase">SSH Manager</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">Secure remote access to infrastructure.</p>
        </div>
        <Button onClick={() => setIsNewSessionOpen(true)} className="font-mono uppercase bg-primary text-primary-foreground hover:bg-primary/90">
          <Terminal className="w-4 h-4 mr-2" /> New Session
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        {/* Active Sessions List */}
        <Card className="col-span-1 bg-card/50 backdrop-blur border-border/50 flex flex-col h-full overflow-hidden">
          <CardHeader className="shrink-0 border-b border-border/50">
            <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground">Active Sessions</CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-y-auto custom-scrollbar">
            {sessionsLoading ? (
              <div className="p-4 space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : sessions && sessions.length > 0 ? (
              <div className="divide-y divide-border/50">
                {sessions.map(session => (
                  <div key={session.id} className="p-4 hover:bg-muted/10 transition-colors group">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <Terminal className="w-4 h-4 text-primary" />
                        <span className="font-mono text-sm font-bold text-white">{session.deviceName}</span>
                      </div>
                      <Badge variant="outline" className={cn(
                        "font-mono text-[0.6rem] uppercase px-1.5 py-0",
                        session.status === 'active' ? "text-success border-success/30" : "text-muted-foreground border-border/50"
                      )}>
                        {session.status}
                      </Badge>
                    </div>
                    <div className="text-xs font-mono text-muted-foreground flex items-center justify-between">
                      <span>{session.deviceIp}:{session.port || 22}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(session.startedAt).toLocaleTimeString()}
                      </span>
                    </div>
                    {session.status === 'active' && (
                      <div className="mt-3 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button 
                          size="sm" 
                          variant="destructive" 
                          className="h-7 text-[0.65rem] font-mono uppercase"
                          onClick={() => deleteSession.mutate({ id: session.id })}
                          disabled={deleteSession.isPending}
                        >
                          <X className="w-3 h-3 mr-1" /> Terminate
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center font-mono text-muted-foreground text-sm">
                No active SSH sessions
              </div>
            )}
          </CardContent>
        </Card>

        {/* Mock Terminal UI */}
        <Card className="col-span-1 lg:col-span-2 bg-[#0a0a0a] border-border/50 flex flex-col h-full overflow-hidden shadow-2xl">
          <div className="h-8 bg-muted/20 border-b border-border/50 flex items-center px-4 shrink-0 gap-2">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-destructive/80"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-warning/80"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-success/80"></div>
            </div>
            <div className="mx-auto font-mono text-[0.65rem] text-muted-foreground tracking-widest uppercase">Terminal - View Only</div>
          </div>
          <CardContent className="p-4 flex-1 overflow-y-auto font-mono text-sm leading-relaxed text-slate-300">
            <div className="opacity-70 select-none">
              <p>ANCE Secure Terminal Protocol v2.4.1</p>
              <p>Connected to bridge-proxy.ance.local</p>
              <p className="text-primary mt-2">user@core-router-01:~$ <span className="text-white">show running-config</span></p>
              <p>Building configuration...</p>
              <p>Current configuration : 4122 bytes</p>
              <p>!</p>
              <p>version 15.2</p>
              <p>service timestamps debug datetime msec</p>
              <p>service timestamps log datetime msec</p>
              <p>no service password-encryption</p>
              <p>!</p>
              <p>hostname core-router-01</p>
              <p>!</p>
              <p>boot-start-marker</p>
              <p>boot-end-marker</p>
              <p>!</p>
              <p className="text-primary mt-2">user@core-router-01:~$ <span className="text-white">ping 8.8.8.8</span></p>
              <p>Type escape sequence to abort.</p>
              <p>Sending 5, 100-byte ICMP Echos to 8.8.8.8, timeout is 2 seconds:</p>
              <p>!!!!!</p>
              <p>Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms</p>
              <div className="flex items-center mt-2">
                <span className="text-primary">user@core-router-01:~$</span>
                <span className="w-2 h-4 bg-white/80 animate-pulse ml-2 block"></span>
              </div>
            </div>
            
            {/* Overlay covering terminal to indicate it's a placeholder */}
            <div className="absolute inset-0 bg-background/50 backdrop-blur-[2px] flex items-center justify-center pointer-events-none">
              <div className="bg-card border border-border/50 px-4 py-2 rounded-full font-mono text-xs text-muted-foreground uppercase tracking-widest shadow-2xl">
                Interactive Terminal Disabled
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isNewSessionOpen} onOpenChange={setIsNewSessionOpen}>
        <DialogContent className="bg-card border-border sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="font-mono uppercase tracking-widest text-white">Initialize Session</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">Target Device</label>
              <select 
                value={selectedDeviceId}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
                required 
                className="flex h-10 w-full rounded-md border border-border/50 bg-background/50 px-3 py-2 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option value="" disabled>Select a device...</option>
                {devices?.map(d => (
                  <option key={d.id} value={d.id}>{d.hostname} ({d.ipAddress})</option>
                ))}
              </select>
            </div>
            <Button type="submit" disabled={createSession.isPending || !selectedDeviceId} className="w-full font-mono uppercase bg-primary hover:bg-primary/90 mt-4">
              <Play className="w-4 h-4 mr-2" /> Connect
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
