import { useState } from 'react';
import { useListDevices, useCreateDevice, useUpdateDevice, useDeleteDevice, useGetDeviceHealth, getListDevicesQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Plus, Server, Activity, Trash2, Edit, Cpu, HardDrive } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Device, DeviceInputStatus, DeviceInputVendor } from '@workspace/api-client-react';

const getStatusColor = (status: string) => {
  switch(status) {
    case 'online': return 'bg-success/20 text-success border-success/50';
    case 'offline': return 'bg-destructive/20 text-destructive border-destructive/50';
    case 'warning': return 'bg-warning/20 text-warning border-warning/50';
    default: return 'bg-muted/50 text-muted-foreground border-border';
  }
};

export default function Devices() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: devices, isLoading } = useListDevices();
  const filteredDevices = devices?.filter(d => 
    d.hostname.toLowerCase().includes(search.toLowerCase()) || 
    d.ipAddress.includes(search)
  ) || [];

  const createDevice = useCreateDevice({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDevicesQueryKey() });
        setIsCreateOpen(false);
      }
    }
  });

  const deleteDevice = useDeleteDevice({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDevicesQueryKey() });
        setIsDetailOpen(false);
      }
    }
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight text-white uppercase">Device Inventory</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">Manage and monitor infrastructure assets.</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="font-mono uppercase bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> Register Device
        </Button>
      </div>

      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader className="py-4 border-b border-border/50">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search hostname or IP..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 font-mono bg-background/50 border-border/50 focus-visible:ring-primary/50"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-background/50">
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Hostname</TableHead>
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">IP Address</TableHead>
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Vendor</TableHead>
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Location</TableHead>
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Status</TableHead>
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground text-right">Metrics</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({length: 5}).map((_, i) => (
                    <TableRow key={i} className="border-border/50">
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredDevices.length > 0 ? (
                  filteredDevices.map((device) => (
                    <TableRow 
                      key={device.id} 
                      className="border-border/50 hover:bg-muted/20 cursor-pointer transition-colors"
                      onClick={() => {
                        setSelectedDevice(device);
                        setIsDetailOpen(true);
                      }}
                    >
                      <TableCell className="font-mono text-sm text-white font-medium">{device.hostname}</TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">{device.ipAddress}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono text-[0.65rem] uppercase border-border/50 text-muted-foreground bg-background/50">
                          {device.vendor}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground truncate max-w-[150px]">{device.location || 'Unknown'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn("font-mono text-[0.65rem] uppercase tracking-wider", getStatusColor(device.status))}>
                          {device.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-3 text-xs font-mono text-muted-foreground">
                          <span className="flex items-center gap-1"><Cpu className="w-3 h-3" /> {device.cpuUsage ?? 0}%</span>
                          <span className="flex items-center gap-1"><HardDrive className="w-3 h-3" /> {device.ramUsage ?? 0}%</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground font-mono text-sm">
                      No devices found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="bg-card border-border sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="font-mono uppercase tracking-widest text-white flex items-center gap-2">
              <Server className="w-5 h-5 text-primary" />
              Device Details
            </DialogTitle>
          </DialogHeader>
          {selectedDevice && (
            <div className="space-y-6 pt-4">
              <div className="flex items-center justify-between p-4 bg-background/50 rounded-lg border border-border/50">
                <div>
                  <h3 className="font-mono font-bold text-lg text-white">{selectedDevice.hostname}</h3>
                  <p className="font-mono text-sm text-muted-foreground">{selectedDevice.ipAddress}</p>
                </div>
                <Badge variant="outline" className={cn("font-mono text-xs uppercase px-2 py-1", getStatusColor(selectedDevice.status))}>
                  {selectedDevice.status}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="font-mono text-[0.65rem] text-muted-foreground uppercase tracking-wider">Vendor</span>
                  <p className="font-mono text-sm text-white capitalize">{selectedDevice.vendor}</p>
                </div>
                <div className="space-y-1">
                  <span className="font-mono text-[0.65rem] text-muted-foreground uppercase tracking-wider">OS</span>
                  <p className="font-mono text-sm text-white">{selectedDevice.os}</p>
                </div>
                <div className="space-y-1">
                  <span className="font-mono text-[0.65rem] text-muted-foreground uppercase tracking-wider">Location</span>
                  <p className="font-mono text-sm text-white">{selectedDevice.location || 'N/A'}</p>
                </div>
                <div className="space-y-1">
                  <span className="font-mono text-[0.65rem] text-muted-foreground uppercase tracking-wider">Uptime</span>
                  <p className="font-mono text-sm text-white">{selectedDevice.uptime || '0h'}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 bg-background/50 rounded-lg border border-border/50">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-xs text-muted-foreground flex items-center gap-1"><Cpu className="w-3 h-3"/> CPU</span>
                    <span className="font-mono text-xs text-white">{selectedDevice.cpuUsage || 0}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-muted overflow-hidden rounded-full">
                    <div className="h-full bg-primary" style={{ width: `${selectedDevice.cpuUsage || 0}%` }}></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-xs text-muted-foreground flex items-center gap-1"><HardDrive className="w-3 h-3"/> RAM</span>
                    <span className="font-mono text-xs text-white">{selectedDevice.ramUsage || 0}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-muted overflow-hidden rounded-full">
                    <div className="h-full bg-primary" style={{ width: `${selectedDevice.ramUsage || 0}%` }}></div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border/50">
                <Button 
                  variant="destructive" 
                  className="font-mono uppercase text-xs"
                  onClick={() => deleteDevice.mutate({ id: selectedDevice.id })}
                  disabled={deleteDevice.isPending}
                >
                  <Trash2 className="w-4 h-4 mr-2" /> Delete
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Dialog (Simplified) */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="bg-card border-border sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="font-mono uppercase tracking-widest text-white">Register Device</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            createDevice.mutate({
              data: {
                hostname: formData.get('hostname') as string,
                ipAddress: formData.get('ipAddress') as string,
                vendor: formData.get('vendor') as DeviceInputVendor,
                os: formData.get('os') as string,
                status: 'online' as DeviceInputStatus,
              }
            });
          }} className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">Hostname</label>
              <Input name="hostname" required className="font-mono bg-background/50 border-border/50" placeholder="e.g. core-router-01" />
            </div>
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">IP Address</label>
              <Input name="ipAddress" required className="font-mono bg-background/50 border-border/50" placeholder="e.g. 10.0.0.1" />
            </div>
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">Vendor</label>
              <select name="vendor" required className="flex h-10 w-full rounded-md border border-border/50 bg-background/50 px-3 py-2 text-sm font-mono ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                <option value="cisco">Cisco</option>
                <option value="juniper">Juniper</option>
                <option value="fortinet">Fortinet</option>
                <option value="linux">Linux Server</option>
                <option value="windows">Windows Server</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">OS</label>
              <Input name="os" required className="font-mono bg-background/50 border-border/50" placeholder="e.g. IOS XE" />
            </div>
            <Button type="submit" disabled={createDevice.isPending} className="w-full font-mono uppercase bg-primary hover:bg-primary/90 mt-4">
              {createDevice.isPending ? 'Registering...' : 'Register Device'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
