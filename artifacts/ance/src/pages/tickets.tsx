import { useState } from 'react';
import { useListTickets, useCreateTicket, useUpdateTicket, getListTicketsQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Ticket as TicketIcon, Plus, Clock, User, AlertCircle, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TicketInputPriority } from '@workspace/api-client-react';

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'critical': return 'text-destructive bg-destructive/10 border-destructive/20';
    case 'high': return 'text-warning bg-warning/10 border-warning/20';
    case 'medium': return 'text-chart-2 bg-chart-2/10 border-chart-2/20';
    case 'low': return 'text-primary bg-primary/10 border-primary/20';
    default: return 'text-muted-foreground bg-muted/10 border-border/50';
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'open': return 'border-chart-2 text-chart-2';
    case 'in_progress': return 'border-warning text-warning';
    case 'resolved': return 'border-success text-success';
    case 'closed': return 'border-muted-foreground text-muted-foreground';
    default: return 'border-border text-foreground';
  }
};

export default function Tickets() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'all' | 'open' | 'in_progress' | 'resolved' | 'closed'>('open');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: tickets, isLoading } = useListTickets();
  const filteredTickets = tickets?.filter(t => activeTab === 'all' || t.status === activeTab) || [];

  const createTicket = useCreateTicket({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTicketsQueryKey() });
        setIsCreateOpen(false);
      }
    }
  });

  const updateTicket = useUpdateTicket({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTicketsQueryKey() });
      }
    }
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight text-white uppercase">Help Desk</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">Incident tracking and resolution.</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="font-mono uppercase bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> New Ticket
        </Button>
      </div>

      <div className="flex border-b border-border/50 space-x-6 overflow-x-auto custom-scrollbar">
        {(['all', 'open', 'in_progress', 'resolved', 'closed'] as const).map((tab) => (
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
            {tab.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          Array.from({length: 4}).map((_, i) => (
            <Card key={i} className="bg-card/30 border-border/50">
              <CardContent className="p-4 space-y-4">
                <div className="flex justify-between">
                  <Skeleton className="h-6 w-1/3" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
                <Skeleton className="h-4 w-full" />
                <div className="flex gap-4">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : filteredTickets.length > 0 ? (
          filteredTickets.map(ticket => (
            <Card key={ticket.id} className="bg-card/50 backdrop-blur border-border/50 hover:border-border transition-colors">
              <CardContent className="p-5 flex flex-col sm:flex-row gap-6">
                <div className="flex-1 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-mono text-xs text-muted-foreground uppercase tracking-widest">#{ticket.id.slice(0,8)}</span>
                        <Badge variant="outline" className={cn("font-mono text-[0.65rem] uppercase px-1.5 py-0", getPriorityColor(ticket.priority))}>
                          {ticket.priority}
                        </Badge>
                        <Badge variant="outline" className={cn("font-mono text-[0.65rem] uppercase px-1.5 py-0 bg-transparent", getStatusColor(ticket.status))}>
                          {ticket.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <h3 className="font-mono text-lg font-bold text-white">{ticket.title}</h3>
                    </div>
                  </div>
                  
                  <p className="text-sm text-muted-foreground line-clamp-2 font-sans">{ticket.description}</p>
                  
                  <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs font-mono text-muted-foreground/80 pt-2 border-t border-border/30">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-primary" />
                      Opened: {new Date(ticket.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-chart-2" />
                      Assignee: <span className="text-white">{ticket.assignedToName || 'Unassigned'}</span>
                    </span>
                    {ticket.deviceName && (
                      <span className="flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-warning" />
                        Device: {ticket.deviceName}
                      </span>
                    )}
                  </div>
                </div>

                <div className="shrink-0 flex sm:flex-col gap-2 border-t sm:border-t-0 sm:border-l border-border/50 pt-4 sm:pt-0 sm:pl-6 w-full sm:w-40 justify-center">
                  {ticket.status === 'open' && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="w-full font-mono text-xs uppercase bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
                      onClick={() => updateTicket.mutate({ id: ticket.id, data: { status: 'in_progress' } })}
                      disabled={updateTicket.isPending}
                    >
                      Start Work
                    </Button>
                  )}
                  {ticket.status === 'in_progress' && (
                    <Button 
                      size="sm" 
                      className="w-full font-mono text-xs uppercase bg-success text-success-foreground hover:bg-success/90"
                      onClick={() => updateTicket.mutate({ id: ticket.id, data: { status: 'resolved' } })}
                      disabled={updateTicket.isPending}
                    >
                      Resolve
                    </Button>
                  )}
                  {(ticket.status === 'resolved' || ticket.status === 'closed') && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="w-full font-mono text-xs uppercase border-border/50 text-muted-foreground hover:text-white"
                      onClick={() => updateTicket.mutate({ id: ticket.id, data: { status: 'open' } })}
                      disabled={updateTicket.isPending}
                    >
                      Reopen
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="py-16 flex flex-col items-center justify-center border border-dashed border-border/50 rounded-lg bg-card/10">
            <TicketIcon className="w-10 h-10 text-muted-foreground/30 mb-4" />
            <h3 className="font-mono text-lg text-white mb-1">No tickets found</h3>
            <p className="text-sm font-mono text-muted-foreground">The queue is empty for this view.</p>
          </div>
        )}
      </div>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="bg-card border-border sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="font-mono uppercase tracking-widest text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary" />
              Submit Ticket
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            createTicket.mutate({
              data: {
                title: formData.get('title') as string,
                description: formData.get('description') as string,
                priority: formData.get('priority') as TicketInputPriority,
              }
            });
          }} className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">Title</label>
              <Input name="title" required className="font-mono bg-background/50 border-border/50" placeholder="e.g. Switch port flapping" />
            </div>
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">Priority</label>
              <select name="priority" required className="flex h-10 w-full rounded-md border border-border/50 bg-background/50 px-3 py-2 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                <option value="low">Low - Minor issue, no workflow impact</option>
                <option value="medium">Medium - Annoyance, workaround exists</option>
                <option value="high">High - Major feature broken</option>
                <option value="critical">Critical - System down, full outage</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase">Description</label>
              <Textarea 
                name="description" 
                required 
                className="font-mono bg-background/50 border-border/50 min-h-[120px] resize-none" 
                placeholder="Provide detailed information, error codes, and steps to reproduce..." 
              />
            </div>
            <Button type="submit" disabled={createTicket.isPending} className="w-full font-mono uppercase bg-primary hover:bg-primary/90 mt-4">
              Submit Ticket
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
