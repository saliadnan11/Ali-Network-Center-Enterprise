import { useState, useEffect } from 'react';
import { useGetProfile, useUpdateProfile, getGetProfileQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { User, Mail, Building, Phone, Save, X } from 'lucide-react';

export default function Profile() {
  const queryClient = useQueryClient();
  const { data: profile, isLoading } = useGetProfile();
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    department: '',
    phone: '',
    aboutMe: '',
    skills: [] as string[]
  });
  const [newSkill, setNewSkill] = useState('');

  const updateProfile = useUpdateProfile({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() });
      }
    }
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        department: profile.department || '',
        phone: profile.phone || '',
        aboutMe: profile.aboutMe || '',
        skills: profile.skills || []
      });
    }
  }, [profile]);

  const handleSave = () => {
    updateProfile.mutate({ data: formData });
  };

  const addSkill = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return;
    e.preventDefault();
    if (!newSkill.trim() || formData.skills.includes(newSkill.trim())) return;
    setFormData(prev => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
    setNewSkill('');
  };

  const removeSkill = (skill: string) => {
    setFormData(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }));
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-[400px]" />
          <Skeleton className="md:col-span-2 h-[400px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold font-mono tracking-tight text-white uppercase">Operator Profile</h1>
        <p className="text-sm text-muted-foreground font-mono mt-1">Personnel identity and access context.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Panel: Identity Card */}
        <Card className="col-span-1 bg-card/50 backdrop-blur border-border/50 h-fit">
          <CardContent className="p-6 flex flex-col items-center text-center">
            <div className="relative mb-6">
              {profile?.profileImageUrl ? (
                <img src={profile.profileImageUrl} alt="Profile" className="w-32 h-32 rounded-lg object-cover border border-border/50" />
              ) : (
                <div className="w-32 h-32 rounded-lg bg-primary/20 border border-primary/50 text-primary flex items-center justify-center font-mono font-bold text-4xl">
                  {formData.firstName?.[0] || profile?.email?.[0] || 'O'}
                </div>
              )}
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2">
                <Badge variant="outline" className="font-mono text-xs uppercase px-3 py-1 bg-background border-border text-white whitespace-nowrap">
                  {profile?.role.replace('_', ' ')}
                </Badge>
              </div>
            </div>

            <h2 className="text-xl font-bold font-mono text-white mt-2">
              {formData.firstName} {formData.lastName}
            </h2>
            <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest mt-1">
              ID: {profile?.id.slice(0, 8)}
            </p>

            <div className="w-full mt-8 space-y-4 text-left">
              <div className="flex items-center gap-3 text-sm font-mono text-muted-foreground border-b border-border/30 pb-3">
                <Mail className="w-4 h-4 text-primary" />
                <span className="truncate">{profile?.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm font-mono text-muted-foreground border-b border-border/30 pb-3">
                <Building className="w-4 h-4 text-primary" />
                <Input 
                  value={formData.department}
                  onChange={(e) => setFormData({...formData, department: e.target.value})}
                  placeholder="Department"
                  className="h-8 bg-transparent border-transparent focus-visible:border-border/50 font-mono p-0"
                />
              </div>
              <div className="flex items-center gap-3 text-sm font-mono text-muted-foreground pb-2">
                <Phone className="w-4 h-4 text-primary" />
                <Input 
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  placeholder="Phone Number"
                  className="h-8 bg-transparent border-transparent focus-visible:border-border/50 font-mono p-0"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right Panel: Extended Profile */}
        <Card className="col-span-1 md:col-span-2 bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="border-b border-border/50">
            <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground">Operator Dossier</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-8">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="font-mono text-xs text-muted-foreground uppercase tracking-widest">First Name</label>
                <Input 
                  value={formData.firstName}
                  onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                  className="font-mono bg-background/50 border-border/50" 
                />
              </div>
              <div className="space-y-2">
                <label className="font-mono text-xs text-muted-foreground uppercase tracking-widest">Last Name</label>
                <Input 
                  value={formData.lastName}
                  onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                  className="font-mono bg-background/50 border-border/50" 
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="font-mono text-xs text-muted-foreground uppercase tracking-widest">About Me</label>
              <Textarea 
                value={formData.aboutMe}
                onChange={(e) => setFormData({...formData, aboutMe: e.target.value})}
                placeholder="Background, current projects, out-of-office status..."
                className="font-mono bg-background/50 border-border/50 min-h-[120px] resize-none" 
              />
            </div>

            <div className="space-y-3">
              <label className="font-mono text-xs text-muted-foreground uppercase tracking-widest block">Technical Skills / Certifications</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {formData.skills.map(skill => (
                  <Badge key={skill} variant="secondary" className="font-mono text-xs px-2 py-1 bg-primary/10 text-primary border border-primary/20 flex items-center gap-1">
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} className="hover:text-white rounded-full p-0.5">
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input 
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={addSkill}
                  placeholder="Add skill and press Enter"
                  className="font-mono bg-background/50 border-border/50 max-w-xs" 
                />
                <Button type="button" variant="outline" onClick={addSkill} className="font-mono uppercase text-xs border-border/50">Add</Button>
              </div>
            </div>

            <div className="pt-6 border-t border-border/50 flex justify-end">
              <Button onClick={handleSave} disabled={updateProfile.isPending} className="font-mono uppercase bg-primary hover:bg-primary/90">
                <Save className="w-4 h-4 mr-2" /> Update Profile
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
