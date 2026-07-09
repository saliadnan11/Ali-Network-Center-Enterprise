import { useState } from 'react';
import { useListAssets, useCreateAsset, useUpdateAsset, useDeleteAsset, getListAssetsQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Box, Plus, Search, Router, Shield, Server, HardDrive, Wifi, Battery, AlertTriangle, Trash2, Edit } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AssetInputCategory, AssetInputStatus } from '@workspace/api-client-react';

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'router': return Router;
    case 'switch': return Network;
    case 'firewall': return Shield;
    case 'server': return Server;
    case 'storage': return HardDrive;
    case 'accessPoint': return Wifi;
    case 'ups': return Battery;
    default: return Box;
  }
};

const Network = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="16" y="16" width="6" height="6" rx="1" />
    <rect x="2" y="16" width="6" height="6" rx="1" />
    <rect x="9" y="2" width="6" height="6" rx="1" />
    <path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3" />
    <path d="M12 12V8" />
  </svg>
);

const isWarrantyExpiringSoon = (dateString?: string | null) => {
  if (!dateString) return false;
  const expiry = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(expiry.getTime() - now.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays <= 90 && expiry > now;
};

export default function Assets() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<any>(null);

  const { data: assets, isLoading } = useListAssets({ 
    category: categoryFilter !== 'all' ? categoryFilter : undefined,
    search: search || undefined
  });

  const createAsset = useCreateAsset({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAssetsQueryKey() });
        setIsCreateOpen(false);
      }
    }
  });

  const deleteAsset = useDeleteAsset({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAssetsQueryKey() });
        setSelectedAsset(null);
      }
    }
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight text-white uppercase">Asset Management</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">Hardware lifecycle and inventory tracking.</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="font-mono uppercase bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> Add Asset
        </Button>
      </div>

      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader className="py-4 border-b border-border/50 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search SN, name, or model..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 font-mono bg-background/50 border-border/50"
            />
          </div>
          <select 
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="flex h-10 w-full sm:w-[200px] rounded-md border border-border/50 bg-background/50 px-3 py-2 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <option value="all">All Categories</option>
            <option value="router">Routers</option>
            <option value="switch">Switches</option>
            <option value="firewall">Firewalls</option>
            <option value="server">Servers</option>
            <option value="storage">Storage</option>
            <option value="accessPoint">Access Points</option>
            <option value="ups">Power/UPS</option>
            <option value="other">Other</option>
          </select>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-background/50">
                <TableRow className="border-border/50">
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Asset</TableHead>
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Serial No.</TableHead>
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Location</TableHead>
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Status</TableHead>
                  <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Warranty</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({length: 5}).map((_, i) => (
                    <TableRow key={i} className="border-border/50">
                      <TableCell><div className="flex items-center gap-3"><Skeleton className="w-8 h-8 rounded" /><div className="space-y-2"><Skeleton className="w-24 h-4" /><Skeleton className="w-16 h-3" /></div></div></TableCell>
                      <TableCell><Skeleton className="w-24 h-4" /></TableCell>
                      <TableCell><Skeleton className="w-20 h-4" /></TableCell>
                      <TableCell><Skeleton className="w-16 h-5 rounded-full" /></TableCell>
                      <TableCell><Skeleton className="w-24 h-4" /></TableCell>
                    </TableRow>
                  ))
                ) : assets && assets.length > 0 ? (
                  assets.map(asset => {
                    const Icon = getCategoryIcon(asset.category);
                    const warrantyWarning = isWarrantyExpiringSoon(asset.warrantyExpiry);
                    
                    return (
                      <TableRow 
                        key={asset.id} 
                        className="border-border/50 hover:bg-muted/20 cursor-pointer"
                        onClick={() => setSelectedAsset(asset)}
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded border border-border/50 bg-background/50 flex items-center justify-center shrink-0">
                              <Icon className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                              <p className="font-mono text-sm font-bold text-white">{asset.name}</p>
                              <p className="font-mono text-xs text-muted-foreground uppercase">{asset.vendor} {asset.model}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-sm text-muted-foreground">{asset.serialNumber}</TableCell>
                        <TableCell className="font-mono text-sm text-muted-foreground">{asset.location || 'N/A'}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn(
                            "font-mono text-[0.65rem] uppercase px-1.5 py-0 border-border/50",
                            asset.status === 'active' ? 'text-success bg-success/10 border-success/30' : 
                            asset.status === 'maintenance' ? 'text-warning bg-warning/10 border-warning/30' :
                            'text-muted-foreground'
                          )}>
                            {asset.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {asset.warrantyExpiry ? (
                            <span className={cn("flex items-center gap-1.5", warrantyWarning ? "text-warning" : "text-muted-foreground")}>
                              {warrantyWarning && <AlertTriangle className="w-3 h-3" />}
                              {new Date(asset.warrantyExpiry).toLocaleDateString()}
                            </span>
                          ) : (
                            <span className="text-muted-foreground/50">N/A</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground font-mono text-sm">
                      No assets found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!selectedAsset} onOpenChange={(open) => !open && setSelectedAsset(null)}>
        <DialogContent className="bg-card border-border sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="font-mono uppercase tracking-widest text-white flex items-center gap-2">
              <Box className="w-5 h-5 text-primary" />
              Asset Details
            </DialogTitle>
          </DialogHeader>
          {selectedAsset && (
            <div className="space-y-6 pt-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-mono font-bold text-xl text-white">{selectedAsset.name}</h3>
                  <p className="font-mono text-sm text-muted-foreground">{selectedAsset.vendor} {selectedAsset.model}</p>
                </div>
                <Badge variant="outline" className={cn(
                  "font-mono text-xs uppercase px-2 py-1",
                  selectedAsset.status === 'active' ? 'text-success bg-success/10 border-success/30' : 
                  selectedAsset.status === 'maintenance' ? 'text-warning bg-warning/10 border-warning/30' :
                  'text-muted-foreground border-border/50 bg-muted/20'
                )}>
                  {selectedAsset.status}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 bg-background/50 rounded-lg border border-border/50">
                <div className="space-y-1">
                  <span className="font-mono text-[0.65rem] text-muted-foreground uppercase tracking-wider">Serial Number</span>
                  <p className="font-mono text-sm text-white break-all">{selectedAsset.serialNumber}</p>
                </div>
                <div className="space-y-1">
                  <span className="font-mono text-[0.65rem] text-muted-foreground uppercase tracking-wider">Category</span>
                  <p className="font-mono text-sm text-white capitalize">{selectedAsset.category}</p>
                </div>
                <div className="space-y-1">
                  <span className="font-mono text-[0.65rem] text-muted-foreground uppercase tracking-wider">Location / Rack</span>
                  <p className="font-mono text-sm text-white">
                    {selectedAsset.location || 'Unknown'} 
                    {selectedAsset.rack ? ` / ${selectedAsset.rack}` : ''}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="font-mono text-[0.65rem] text-muted-foreground uppercase tracking-wider">Warranty Expiry</span>
                  <p className={cn(
                    "font-mono text-sm flex items-center gap-1.5",
                    isWarrantyExpiringSoon(selectedAsset.warrantyExpiry) ? "text-warning font-bold" : "text-white"
                  )}>
                    {selectedAsset.warrantyExpiry ? new Date(selectedAsset.warrantyExpiry).toLocaleDateString() : 'N/A'}
                    {isWarrantyExpiringSoon(selectedAsset.warrantyExpiry) && <AlertTriangle className="w-3 h-3" />}
                  </p>
                </div>
              </div>

              {(selectedAsset.purchaseDate || selectedAsset.cost || selectedAsset.supplier) && (
                <div className="grid grid-cols-2 gap-4 p-4 bg-background/50 rounded-lg border border-border/50">
                  {selectedAsset.purchaseDate && (
                    <div className="space-y-1">
                      <span className="font-mono text-[0.65rem] text-muted-foreground uppercase tracking-wider">Purchase Date</span>
                      <p className="font-mono text-sm text-white">{new Date(selectedAsset.purchaseDate).toLocaleDateString()}</p>
                    </div>
                  )}
                  {selectedAsset.cost !== null && (
                    <div className="space-y-1">
                      <span className="font-mono text-[0.65rem] text-muted-foreground uppercase tracking-wider">Cost</span>
                      <p className="font-mono text-sm text-white">${selectedAsset.cost.toFixed(2)}</p>
                    </div>
                  )}
                  {selectedAsset.supplier && (
                    <div className="space-y-1 col-span-2">
                      <span className="font-mono text-[0.65rem] text-muted-foreground uppercase tracking-wider">Supplier</span>
                      <p className="font-mono text-sm text-white">{selectedAsset.supplier}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-border/50">
                <Button 
                  variant="destructive" 
                  className="font-mono uppercase text-xs"
                  onClick={() => deleteAsset.mutate({ id: selectedAsset.id })}
                  disabled={deleteAsset.isPending}
                >
                  <Trash2 className="w-4 h-4 mr-2" /> Delete Asset
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="bg-card border-border sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="font-mono uppercase tracking-widest text-white">Add New Asset</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            createAsset.mutate({
              data: {
                name: formData.get('name') as string,
                category: formData.get('category') as AssetInputCategory,
                vendor: formData.get('vendor') as string,
                model: formData.get('model') as string,
                serialNumber: formData.get('serialNumber') as string,
                status: 'active' as AssetInputStatus,
                location: formData.get('location') as string || undefined,
                warrantyExpiry: formData.get('warrantyExpiry') as string || undefined,
              }
            });
          }} className="space-y-4 pt-4 h-[60vh] overflow-y-auto custom-scrollbar px-1">
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">Asset Name *</label>
              <Input name="name" required className="font-mono bg-background/50 border-border/50" placeholder="e.g. Core Switch A" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="font-mono text-xs text-muted-foreground uppercase">Category *</label>
                <select name="category" required className="flex h-10 w-full rounded-md border border-border/50 bg-background/50 px-3 py-2 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <option value="router">Router</option>
                  <option value="switch">Switch</option>
                  <option value="firewall">Firewall</option>
                  <option value="server">Server</option>
                  <option value="storage">Storage</option>
                  <option value="accessPoint">Access Point</option>
                  <option value="ups">UPS</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="font-mono text-xs text-muted-foreground uppercase">Serial Number *</label>
                <Input name="serialNumber" required className="font-mono bg-background/50 border-border/50" placeholder="SN..." />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="font-mono text-xs text-muted-foreground uppercase">Vendor *</label>
                <Input name="vendor" required className="font-mono bg-background/50 border-border/50" placeholder="e.g. Cisco" />
              </div>
              <div className="space-y-2">
                <label className="font-mono text-xs text-muted-foreground uppercase">Model *</label>
                <Input name="model" required className="font-mono bg-background/50 border-border/50" placeholder="e.g. C9300" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">Location</label>
              <Input name="location" className="font-mono bg-background/50 border-border/50" placeholder="e.g. MDF-1" />
            </div>
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">Warranty Expiry Date</label>
              <Input name="warrantyExpiry" type="date" className="font-mono bg-background/50 border-border/50" />
            </div>
            <Button type="submit" disabled={createAsset.isPending} className="w-full font-mono uppercase bg-primary hover:bg-primary/90 mt-6">
              Save Asset
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
