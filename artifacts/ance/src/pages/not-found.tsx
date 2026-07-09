import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { ShieldAlert } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      
      <div className="relative z-10 w-full max-w-md p-8 border border-border bg-card/50 backdrop-blur-xl shadow-2xl rounded-lg flex flex-col items-center text-center">
        <div className="w-16 h-16 bg-destructive/20 flex items-center justify-center rounded-lg border border-destructive/50 mb-6">
          <ShieldAlert className="w-8 h-8 text-destructive" />
        </div>
        <h1 className="text-4xl font-mono font-bold tracking-tight text-white mb-2">404</h1>
        <p className="text-muted-foreground font-mono text-sm tracking-widest uppercase mb-8">Sector Not Found</p>
        
        <p className="text-sm font-mono text-muted-foreground mb-8">
          The requested system pathway does not exist or access is restricted.
        </p>
        
        <Button asChild className="w-full font-mono uppercase tracking-wider bg-primary hover:bg-primary/90 text-primary-foreground h-12">
          <Link href="/">Return to Command Center</Link>
        </Button>
      </div>
    </div>
  );
}
