import { useAuth } from '@workspace/replit-auth-web';
import { Button } from '@/components/ui/button';
import { ShieldAlert } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden">
      {/* Decorative grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      
      <div className="relative z-10 w-full max-w-md p-8 border border-border bg-card/50 backdrop-blur-xl shadow-2xl rounded-lg flex flex-col items-center">
        <div className="w-16 h-16 bg-primary/20 flex items-center justify-center rounded-lg border border-primary/50 mb-6">
          <ShieldAlert className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-mono font-bold tracking-tight text-white mb-2 uppercase">ANCE</h1>
        <p className="text-muted-foreground font-mono text-sm tracking-widest uppercase mb-8">NOC • SOC Command Center</p>
        
        <div className="w-full space-y-4">
          <Button 
            onClick={login}
            size="lg" 
            className="w-full font-mono uppercase tracking-wider bg-primary hover:bg-primary/90 text-primary-foreground h-12"
          >
            Authenticate Session
          </Button>
          <p className="text-xs text-center text-muted-foreground font-mono uppercase mt-4">
            Authorized Personnel Only
          </p>
        </div>
      </div>
    </div>
  );
}
