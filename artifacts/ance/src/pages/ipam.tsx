import { useState } from 'react';
import { useListSubnets, useListIpAddresses, useCreateSubnet, useCreateIpAddress, getListSubnetsQueryKey, getListIpAddressesQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Network, Plus, Server } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { IpAddressInputStatus } from '@workspace/api-client-react';

const getIpStatusColor = (status: string) => {
  switch(status) {
    case 'available': return 'bg-success/20 text-success border-success/50';
    case 'assigned': return 'bg-primary/20 text-primary border-primary/50';
    case 'reserved': return 'bg-warning/20 text-warning border-warning/50';
    case 'deprecated': return 'bg-destructive/20 text-destructive border-destructive/50';
    default: return 'bg-muted/50 text-muted-foreground border-border';
  }
};

export default function Ipam() {
  const queryClient = useQueryClient();
  const [selectedSubnetId, setSelectedSubnetId] = useState<string | null>(null);
  const [isSubnetModalOpen, setIsSubnetModalOpen] = useState(false);
  const [isIpModalOpen, setIsIpModalOpen] = useState(false);

  const { data: subnets, isLoading: subnetsLoading } = useListSubnets();
  const { data: ips, isLoading: ipsLoading } = useListIpAddresses(
    selectedSubnetId ? { subnetId: selectedSubnetId } : undefined,
    { query: { enabled: !!selectedSubnetId, queryKey: getListIpAddressesQueryKey({ subnetId: selectedSubnetId || undefined }) } }
  );

  const createSubnet = useCreateSubnet({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListSubnetsQueryKey() });
        setIsSubnetModalOpen(false);
      }
    }
  });

  const createIp = useCreateIpAddress({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListIpAddressesQueryKey() });
        setIsIpModalOpen(false);
      }
    }
  });

  // Select first subnet automatically when loaded
  if (subnets && subnets.length > 0 && !selectedSubnetId && !subnetsLoading) {
    setSelectedSubnetId(subnets[0].id);
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-[calc(100vh-6rem)] flex flex-col">
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight text-white uppercase">IP Address Management</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">Network topologies and address allocation.</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-0">
        {/* Subnets Panel */}
        <Card className="w-full lg:w-1/3 bg-card/50 backdrop-blur border-border/50 flex flex-col h-full overflow-hidden">
          <CardHeader className="shrink-0 border-b border-border/50 flex flex-row items-center justify-between py-3">
            <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground">Subnets</CardTitle>
            <Button size="sm" variant="ghost" onClick={() => setIsSubnetModalOpen(true)} className="h-8 px-2 text-primary hover:text-primary hover:bg-primary/10">
              <Plus className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-0 overflow-y-auto custom-scrollbar">
            {subnetsLoading ? (
              <div className="p-4 space-y-3">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : subnets && subnets.length > 0 ? (
              <div className="divide-y divide-border/50">
                {subnets.map(subnet => {
                  const utilization = Math.round((subnet.usedCount / subnet.totalCount) * 100);
                  const isSelected = selectedSubnetId === subnet.id;
                  
                  return (
                    <div 
                      key={subnet.id} 
                      className={cn(
                        "p-4 cursor-pointer transition-colors border-l-2",
                        isSelected ? "bg-primary/5 border-primary" : "hover:bg-muted/10 border-transparent"
                      )}
                      onClick={() => setSelectedSubnetId(subnet.id)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-mono text-sm font-bold text-white">{subnet.cidr}</div>
                        <Badge variant="outline" className="font-mono text-[0.6rem] uppercase px-1.5 py-0 border-border/50 text-muted-foreground">
                          VLAN {subnet.vlan || 'N/A'}
                        </Badge>
                      </div>
                      <div className="text-xs font-mono text-muted-foreground mb-3">{subnet.name}</div>
                      
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center text-[0.65rem] font-mono uppercase text-muted-foreground">
                          <span>Utilization</span>
                          <span>{utilization}% ({subnet.usedCount}/{subnet.totalCount})</span>
                        </div>
                        <div className="h-1.5 w-full bg-muted overflow-hidden rounded-full">
                          <div 
                            className={cn("h-full", utilization > 90 ? "bg-destructive" : utilization > 75 ? "bg-warning" : "bg-primary")} 
                            style={{ width: `${utilization}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center font-mono text-muted-foreground text-sm">No subnets defined.</div>
            )}
          </CardContent>
        </Card>

        {/* IPs Panel */}
        <Card className="flex-1 bg-card/50 backdrop-blur border-border/50 flex flex-col h-full overflow-hidden">
          <CardHeader className="shrink-0 border-b border-border/50 flex flex-row items-center justify-between py-3">
            <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground">
              {selectedSubnetId ? subnets?.find(s => s.id === selectedSubnetId)?.cidr : 'Select a subnet'}
            </CardTitle>
            {selectedSubnetId && (
              <Button size="sm" onClick={() => setIsIpModalOpen(true)} className="h-8 font-mono text-xs uppercase bg-primary text-primary-foreground hover:bg-primary/90">
                <Plus className="w-3 h-3 mr-1" /> Allocate IP
              </Button>
            )}
          </CardHeader>
          <CardContent className="p-0 overflow-y-auto custom-scrollbar">
            {!selectedSubnetId ? (
              <div className="h-full flex items-center justify-center text-muted-foreground font-mono text-sm">
                Select a subnet to view addresses
              </div>
            ) : ipsLoading ? (
              <div className="p-4 space-y-2">
                {Array.from({length: 8}).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : ips && ips.length > 0 ? (
              <div className="divide-y divide-border/50">
                {ips.map(ip => (
                  <div key={ip.id} className="p-3 flex items-center justify-between hover:bg-muted/10 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-32 font-mono text-sm font-bold text-white">{ip.address}</div>
                      <Badge variant="outline" className={cn("font-mono text-[0.65rem] uppercase px-2 py-0.5", getIpStatusColor(ip.status))}>
                        {ip.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground">
                      {ip.hostname && (
                        <span className="flex items-center gap-1"><Server className="w-3 h-3" /> {ip.hostname}</span>
                      )}
                      {ip.description && <span className="truncate max-w-[200px] hidden sm:block">{ip.description}</span>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center font-mono text-muted-foreground text-sm">
                No IP addresses allocated in this subnet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Subnet Modal */}
      <Dialog open={isSubnetModalOpen} onOpenChange={setIsSubnetModalOpen}>
        <DialogContent className="bg-card border-border sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="font-mono uppercase tracking-widest text-white">Add Subnet</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            createSubnet.mutate({
              data: {
                cidr: formData.get('cidr') as string,
                name: formData.get('name') as string,
                vlan: parseInt(formData.get('vlan') as string) || undefined,
              }
            });
          }} className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">CIDR Block</label>
              <Input name="cidr" required placeholder="e.g. 10.0.0.0/24" className="font-mono bg-background/50 border-border/50" />
            </div>
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">Name/Description</label>
              <Input name="name" required placeholder="e.g. Server DMZ" className="font-mono bg-background/50 border-border/50" />
            </div>
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">VLAN ID (Optional)</label>
              <Input name="vlan" type="number" placeholder="e.g. 100" className="font-mono bg-background/50 border-border/50" />
            </div>
            <Button type="submit" disabled={createSubnet.isPending} className="w-full font-mono uppercase bg-primary hover:bg-primary/90 mt-4">
              Add Subnet
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add IP Modal */}
      <Dialog open={isIpModalOpen} onOpenChange={setIsIpModalOpen}>
        <DialogContent className="bg-card border-border sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="font-mono uppercase tracking-widest text-white">Allocate IP</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!selectedSubnetId) return;
            const formData = new FormData(e.currentTarget);
            createIp.mutate({
              data: {
                subnetId: selectedSubnetId,
                address: formData.get('address') as string,
                status: formData.get('status') as IpAddressInputStatus,
                hostname: formData.get('hostname') as string || undefined,
              }
            });
          }} className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">IP Address</label>
              <Input name="address" required placeholder="e.g. 10.0.0.15" className="font-mono bg-background/50 border-border/50" />
            </div>
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">Status</label>
              <select name="status" required className="flex h-10 w-full rounded-md border border-border/50 bg-background/50 px-3 py-2 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                <option value="assigned">Assigned</option>
                <option value="reserved">Reserved</option>
                <option value="deprecated">Deprecated</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">Hostname (Optional)</label>
              <Input name="hostname" placeholder="e.g. web-srv-01" className="font-mono bg-background/50 border-border/50" />
            </div>
            <Button type="submit" disabled={createIp.isPending} className="w-full font-mono uppercase bg-primary hover:bg-primary/90 mt-4">
              Allocate
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
