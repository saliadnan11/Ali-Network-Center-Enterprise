import { useState, useEffect } from 'react';
import { useGetSettings, useUpdateSettings, useListUsers, useUpdateUser, getGetSettingsQueryKey, getListUsersQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Settings as SettingsIcon, Bell, Users, Shield, Save } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PlatformSettingsUpdateTheme, UserUpdateRole } from '@workspace/api-client-react';

export default function Settings() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'general' | 'notifications' | 'users' | 'security'>('general');
  
  const { data: settings, isLoading: settingsLoading } = useGetSettings();
  const { data: users, isLoading: usersLoading } = useListUsers({ query: { enabled: activeTab === 'users', queryKey: getListUsersQueryKey() } });

  const updateSettings = useUpdateSettings({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
      }
    }
  });

  const updateUser = useUpdateUser({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
      }
    }
  });

  // Local state for settings form
  const [formData, setFormData] = useState({
    theme: 'dark' as PlatformSettingsUpdateTheme,
    sessionTimeout: 30,
    notificationsEnabled: true,
    emailAlerts: true,
    slackEnabled: false,
    telegramEnabled: false,
    slackWebhook: '',
    telegramToken: '',
    maxLoginAttempts: 5,
  });

  // Update local state when settings load
  useEffect(() => {
    if (settings) {
      setFormData({
        theme: settings.theme,
        sessionTimeout: settings.sessionTimeout,
        notificationsEnabled: settings.notificationsEnabled,
        emailAlerts: settings.emailAlerts,
        slackEnabled: settings.slackEnabled,
        telegramEnabled: settings.telegramEnabled,
        slackWebhook: settings.slackWebhook || '',
        telegramToken: settings.telegramToken || '',
        maxLoginAttempts: settings.maxLoginAttempts,
      });
    }
  }, [settings]);

  const handleSaveSettings = () => {
    updateSettings.mutate({ data: formData });
  };

  const tabs = [
    { id: 'general', label: 'General', icon: SettingsIcon },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'security', label: 'Security', icon: Shield },
  ] as const;

  if (settingsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold font-mono tracking-tight text-white uppercase">Platform Settings</h1>
        <p className="text-sm text-muted-foreground font-mono mt-1">Configure global application parameters.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Navigation Sidebar */}
        <div className="w-full md:w-64 shrink-0 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-mono font-medium transition-colors border",
                activeTab === tab.id 
                  ? "bg-primary/10 text-primary border-primary/20" 
                  : "text-muted-foreground border-transparent hover:bg-muted/10 hover:text-white"
              )}
            >
              <tab.icon className="w-4 h-4" />
              <span className="uppercase tracking-wider">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          <Card className="bg-card/50 backdrop-blur border-border/50">
            <CardHeader className="border-b border-border/50">
              <CardTitle className="font-mono text-lg text-white uppercase tracking-wider">
                {tabs.find(t => t.id === activeTab)?.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              
              {activeTab === 'general' && (
                <div className="space-y-6 max-w-2xl">
                  <div className="space-y-3">
                    <label className="font-mono text-xs text-muted-foreground uppercase tracking-widest block">UI Theme</label>
                    <select 
                      value={formData.theme}
                      onChange={(e) => setFormData({ ...formData, theme: e.target.value as PlatformSettingsUpdateTheme })}
                      className="flex h-10 w-full rounded-md border border-border/50 bg-background/50 px-3 py-2 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <option value="dark">Dark Theme (Default)</option>
                      <option value="light">Light Theme</option>
                      <option value="system">System Preference</option>
                    </select>
                  </div>
                  
                  <div className="space-y-3">
                    <label className="font-mono text-xs text-muted-foreground uppercase tracking-widest block">Session Timeout (Minutes)</label>
                    <Input 
                      type="number" 
                      value={formData.sessionTimeout}
                      onChange={(e) => setFormData({ ...formData, sessionTimeout: parseInt(e.target.value) || 30 })}
                      className="font-mono bg-background/50 border-border/50" 
                    />
                    <p className="text-[0.65rem] text-muted-foreground font-mono uppercase">Inactive sessions will be automatically terminated.</p>
                  </div>

                  <div className="pt-4 border-t border-border/50">
                    <Button onClick={handleSaveSettings} disabled={updateSettings.isPending} className="font-mono uppercase bg-primary hover:bg-primary/90">
                      <Save className="w-4 h-4 mr-2" /> Save General Settings
                    </Button>
                  </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-8 max-w-2xl">
                  <div className="flex items-center justify-between py-2">
                    <div className="space-y-1">
                      <h4 className="font-mono text-sm text-white font-bold">Global Notifications</h4>
                      <p className="text-xs text-muted-foreground font-mono">Enable or disable all outbound alerts.</p>
                    </div>
                    <Switch 
                      checked={formData.notificationsEnabled} 
                      onCheckedChange={(checked) => setFormData({ ...formData, notificationsEnabled: checked })}
                    />
                  </div>

                  <div className="space-y-6 pt-4 border-t border-border/50">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h4 className="font-mono text-sm text-white font-bold">Email Alerts</h4>
                        <p className="text-xs text-muted-foreground font-mono">Send critical alerts to configured admin emails.</p>
                      </div>
                      <Switch 
                        checked={formData.emailAlerts} 
                        onCheckedChange={(checked) => setFormData({ ...formData, emailAlerts: checked })}
                        disabled={!formData.notificationsEnabled}
                      />
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <h4 className="font-mono text-sm text-white font-bold">Slack Integration</h4>
                        </div>
                        <Switch 
                          checked={formData.slackEnabled} 
                          onCheckedChange={(checked) => setFormData({ ...formData, slackEnabled: checked })}
                          disabled={!formData.notificationsEnabled}
                        />
                      </div>
                      {formData.slackEnabled && (
                        <div className="pl-4 border-l-2 border-primary/30">
                          <Input 
                            placeholder="Webhook URL" 
                            value={formData.slackWebhook}
                            onChange={(e) => setFormData({ ...formData, slackWebhook: e.target.value })}
                            className="font-mono bg-background/50 border-border/50" 
                          />
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <h4 className="font-mono text-sm text-white font-bold">Telegram Integration</h4>
                        </div>
                        <Switch 
                          checked={formData.telegramEnabled} 
                          onCheckedChange={(checked) => setFormData({ ...formData, telegramEnabled: checked })}
                          disabled={!formData.notificationsEnabled}
                        />
                      </div>
                      {formData.telegramEnabled && (
                        <div className="pl-4 border-l-2 border-primary/30">
                          <Input 
                            placeholder="Bot Token" 
                            type="password"
                            value={formData.telegramToken}
                            onChange={(e) => setFormData({ ...formData, telegramToken: e.target.value })}
                            className="font-mono bg-background/50 border-border/50" 
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border/50">
                    <Button onClick={handleSaveSettings} disabled={updateSettings.isPending} className="font-mono uppercase bg-primary hover:bg-primary/90">
                      <Save className="w-4 h-4 mr-2" /> Save Notifications
                    </Button>
                  </div>
                </div>
              )}

              {activeTab === 'users' && (
                <div className="space-y-4">
                  <div className="overflow-x-auto border border-border/50 rounded-md">
                    <Table>
                      <TableHeader className="bg-background/50">
                        <TableRow className="border-border/50">
                          <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">User</TableHead>
                          <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Role</TableHead>
                          <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Status</TableHead>
                          <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Last Login</TableHead>
                          <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {usersLoading ? (
                          <TableRow><TableCell colSpan={5} className="h-24 text-center"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div></TableCell></TableRow>
                        ) : users && users.length > 0 ? (
                          users.map(user => (
                            <TableRow key={user.id} className="border-border/50">
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  {user.profileImageUrl ? (
                                    <img src={user.profileImageUrl} alt="avatar" className="w-8 h-8 rounded bg-muted" />
                                  ) : (
                                    <div className="w-8 h-8 rounded bg-primary/20 text-primary flex items-center justify-center font-mono font-bold text-xs uppercase">
                                      {user.firstName?.[0] || user.email?.[0] || 'U'}
                                    </div>
                                  )}
                                  <div>
                                    <p className="font-mono text-sm text-white font-medium">{user.firstName} {user.lastName}</p>
                                    <p className="font-mono text-[0.65rem] text-muted-foreground uppercase">{user.email}</p>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <select 
                                  value={user.role}
                                  onChange={(e) => updateUser.mutate({ id: user.id, data: { role: e.target.value as UserUpdateRole }})}
                                  className="h-8 rounded border border-border/50 bg-background/50 px-2 text-xs font-mono uppercase focus:ring-1 focus:ring-primary"
                                >
                                  <option value="super_admin">Super Admin</option>
                                  <option value="admin">Admin</option>
                                  <option value="network_engineer">Network Eng.</option>
                                  <option value="security_engineer">Security Eng.</option>
                                  <option value="viewer">Viewer</option>
                                </select>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className={cn("font-mono text-[0.6rem] uppercase px-1.5 py-0 border-border/50", user.isActive ? "text-success bg-success/10" : "text-muted-foreground bg-muted/50")}>
                                  {user.isActive ? 'Active' : 'Disabled'}
                                </Badge>
                              </TableCell>
                              <TableCell className="font-mono text-xs text-muted-foreground">
                                {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
                              </TableCell>
                              <TableCell className="text-right">
                                <Button 
                                  size="sm" 
                                  variant="outline" 
                                  className="font-mono text-xs uppercase h-8"
                                  onClick={() => updateUser.mutate({ id: user.id, data: { isActive: !user.isActive }})}
                                >
                                  {user.isActive ? 'Disable' : 'Enable'}
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow><TableCell colSpan={5} className="h-24 text-center font-mono text-sm text-muted-foreground">No users found</TableCell></TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}

              {activeTab === 'security' && (
                <div className="space-y-6 max-w-2xl">
                  <div className="space-y-3">
                    <label className="font-mono text-xs text-muted-foreground uppercase tracking-widest block">Max Login Attempts</label>
                    <Input 
                      type="number" 
                      value={formData.maxLoginAttempts}
                      onChange={(e) => setFormData({ ...formData, maxLoginAttempts: parseInt(e.target.value) || 5 })}
                      className="font-mono bg-background/50 border-border/50" 
                    />
                    <p className="text-[0.65rem] text-muted-foreground font-mono uppercase">Account will be locked after this many failed attempts.</p>
                  </div>

                  <div className="pt-4 border-t border-border/50">
                    <Button onClick={handleSaveSettings} disabled={updateSettings.isPending} className="font-mono uppercase bg-primary hover:bg-primary/90">
                      <Save className="w-4 h-4 mr-2" /> Save Security Policies
                    </Button>
                  </div>
                </div>
              )}

            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
