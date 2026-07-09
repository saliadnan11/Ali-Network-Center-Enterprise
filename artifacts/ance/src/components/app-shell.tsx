import { Link, useLocation } from 'wouter';
import { useAuth } from '@workspace/replit-auth-web';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  Server, 
  Activity, 
  Shield, 
  Bell, 
  FileText, 
  Terminal, 
  Network, 
  Ticket, 
  Box, 
  BarChart3, 
  Settings,
  User as UserIcon,
  LogOut
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/devices', label: 'Devices', icon: Server },
  { path: '/monitoring', label: 'Network Monitoring', icon: Activity },
  { path: '/security', label: 'Security Center', icon: Shield },
  { path: '/alerts', label: 'Alerts', icon: Bell },
  { path: '/logs', label: 'Audit Logs', icon: FileText },
  { path: '/ssh', label: 'SSH Manager', icon: Terminal },
  { path: '/ipam', label: 'IP Address Management', icon: Network },
  { path: '/tickets', label: 'Help Desk', icon: Ticket },
  { path: '/assets', label: 'Asset Management', icon: Box },
  { path: '/reports', label: 'Reports', icon: BarChart3 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden selection:bg-primary/30 text-foreground font-sans">
      
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-border bg-sidebar flex flex-col justify-between hidden md:flex z-20">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary/20 flex items-center justify-center rounded border border-primary/50 text-primary">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h1 className="font-mono font-bold text-white leading-none tracking-tight">ANCE</h1>
              <p className="text-[0.65rem] font-mono text-muted-foreground tracking-widest uppercase mt-0.5">NOC • SOC</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1 custom-scrollbar">
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.path || (item.path !== '/' && location.startsWith(item.path));
            return (
              <Link 
                key={item.path} 
                href={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors font-mono",
                  isActive 
                    ? "bg-primary/10 text-primary border border-primary/20" 
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground border border-transparent"
                )}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border space-y-1">
          <Link 
            href="/settings"
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors font-mono",
              location.startsWith('/settings')
                ? "bg-primary/10 text-primary border border-primary/20" 
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground border border-transparent"
            )}
          >
            <Settings className="w-4 h-4" />
            Settings
          </Link>
          <Link 
            href="/profile"
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors font-mono",
              location.startsWith('/profile')
                ? "bg-primary/10 text-primary border border-primary/20" 
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground border border-transparent"
            )}
          >
            <UserIcon className="w-4 h-4" />
            Profile
          </Link>

          <div className="pt-4 mt-2 flex items-center justify-between border-t border-border/50">
            <div className="flex items-center gap-3 truncate">
              {user?.profileImageUrl ? (
                <img src={user.profileImageUrl} alt={user.firstName || 'User'} className="w-8 h-8 rounded bg-muted object-cover" />
              ) : (
                <div className="w-8 h-8 rounded bg-muted flex items-center justify-center font-mono text-xs font-bold text-muted-foreground">
                  {(user?.firstName?.[0] || user?.email?.[0] || 'U').toUpperCase()}
                </div>
              )}
              <div className="truncate">
                <p className="text-xs font-medium text-white truncate">{user?.firstName} {user?.lastName}</p>
                <p className="text-[0.65rem] font-mono text-muted-foreground uppercase truncate">{user?.email}</p>
              </div>
            </div>
            <button 
              onClick={logout}
              className="p-1.5 text-muted-foreground hover:text-destructive transition-colors rounded"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Subtle top ambient glow */}
        <div className="absolute top-0 left-0 right-0 h-1/3 bg-primary/5 blur-[120px] pointer-events-none"></div>
        <div className="flex-1 overflow-y-auto custom-scrollbar relative z-10 p-6 md:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </div>
      </main>

    </div>
  );
}
