"use client"

import React, { useState, useEffect } from 'react';
import { Shield, MapPin, Users, History, Settings as SettingsIcon, Phone, MessageCircle, Mail, Map, Trash2, LogOut, CheckCircle2, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useLocation } from '@/hooks/use-location';
import { SOSButton } from '@/components/safety/sos-button';
import { FakeCallOverlay } from '@/components/safety/fake-call-overlay';
import { SafetyTips } from '@/components/safety/safety-tips';
import { getStoredContacts, saveContacts, getStoredHistory, addActivity, type Contact, type Activity } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function SafeHerApp() {
  const [user, setUser] = useState<{ name: string; phone: string } | null>(null);
  const [activeTab, setActiveTab] = useState('home');
  const [isFakeCalling, setIsFakeCalling] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [history, setHistory] = useState<Activity[]>([]);
  const [sosAlerting, setSosAlerting] = useState(false);
  
  const location = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const storedUser = localStorage.getItem('sh_user');
    if (storedUser) setUser(JSON.parse(storedUser));
    setContacts(getStoredContacts());
    setHistory(getStoredHistory());
  }, []);

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const phone = formData.get('phone') as string;
    if (name && phone) {
      const newUser = { name, phone };
      setUser(newUser);
      localStorage.setItem('sh_user', JSON.stringify(newUser));
      toast({ title: "Welcome to SafeHer", description: `You are now protected, ${name}!` });
    }
  };

  const triggerSOS = () => {
    if (contacts.length === 0) {
      toast({ title: "No Contacts", description: "Add at least one trusted contact first.", variant: "destructive" });
      setActiveTab('circle');
      return;
    }

    setSosAlerting(true);
    addActivity({ type: 'sos', title: 'SOS Alert Triggered', desc: `Alerted ${contacts.length} contacts` });
    setHistory(getStoredHistory());

    const mapLink = `https://maps.google.com/?q=${location.lat},${location.lng}`;
    const message = `EMERGENCY ALERT! ${user?.name} needs help! Location: ${mapLink}`;

    // WhatsApp logic mock
    contacts.forEach(c => {
      window.open(`https://wa.me/${c.phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`, '_blank');
    });

    toast({ title: "SOS Sent", description: "All contacts have been notified via WhatsApp." });
    setTimeout(() => setSosAlerting(false), 5000);
  };

  const handleAddContact = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('cname') as string;
    const phone = formData.get('cphone') as string;
    const rel = formData.get('crel') as string;

    if (contacts.length >= 3) {
      toast({ title: "Limit Reached", description: "You can only have up to 3 trusted contacts.", variant: "destructive" });
      return;
    }

    const newContact: Contact = { id: Date.now().toString(), name, phone, rel };
    const updated = [...contacts, newContact];
    setContacts(updated);
    saveContacts(updated);
    addActivity({ type: 'add', title: 'Contact Added', desc: `${name} (${rel}) added to circle` });
    setHistory(getStoredHistory());
    e.currentTarget.reset();
  };

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 space-y-8">
        <div className="text-center space-y-2 animate-in fade-in slide-in-from-bottom-10">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center mx-auto shadow-2xl mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold font-headline tracking-tighter">SafeHer</h1>
          <p className="text-muted-foreground text-sm">Your silent guardian, always with you 💜</p>
        </div>

        <form onSubmit={handleLogin} className="w-full max-w-sm glass p-8 rounded-[2rem] space-y-4 shadow-2xl">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-primary uppercase tracking-widest ml-1">Full Name</label>
            <Input name="name" placeholder="E.g. Jane Doe" required className="rounded-xl h-12" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold text-primary uppercase tracking-widest ml-1">Phone Number</label>
            <Input name="phone" type="tel" placeholder="+91 XXXXX XXXXX" required className="rounded-xl h-12" />
          </div>
          <Button type="submit" className="w-full h-12 rounded-xl bg-gradient-to-r from-primary to-accent font-bold btn-shimmer">
            Join SafeHer 🚀
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen pb-24 relative overflow-x-hidden">
      {isFakeCalling && <FakeCallOverlay onClose={() => setIsFakeCalling(false)} />}
      
      <header className="p-6 sticky top-0 z-50 glass border-x-0 border-t-0 bg-background/80 backdrop-blur-md flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold font-headline leading-none text-primary">SafeHer</h2>
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">Women's Safety Platform</p>
        </div>
        <Badge variant="outline" className="text-green-400 border-green-400/30 gap-1 bg-green-400/5">
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          Protected
        </Badge>
      </header>

      <main className="p-5">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsContent value="home" className="space-y-6 animate-in fade-in slide-in-from-bottom-5">
            <div className="space-y-1">
              <h3 className="text-2xl font-bold font-headline">Stay Safe 🛡️</h3>
              <p className="text-sm text-muted-foreground">Your circle is watching over you</p>
            </div>

            {sosAlerting && (
              <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/30 animate-pulse">
                <div className="flex items-center gap-2 text-destructive font-bold text-sm">
                  <ShieldAlert className="w-4 h-4" /> 🚨 SOS Active! Sending Alerts...
                </div>
                <p className="text-xs text-muted-foreground mt-1">Live location and emergency message being shared.</p>
              </div>
            )}

            <SOSButton onClick={triggerSOS} />

            <div className="glass p-5 rounded-[1.5rem] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <MapPin className="w-4 h-4 text-primary" /> Live Location
                </div>
                <Badge variant="outline" className="text-[10px] bg-primary/10 border-primary/20">LIVE</Badge>
              </div>
              <div className="bg-background/50 p-3 rounded-xl font-mono text-[10px] text-primary flex justify-between">
                <span>Lat: {location.lat?.toFixed(6) || 'Detecting...'}</span>
                <span>Lng: {location.lng?.toFixed(6) || 'Detecting...'}</span>
              </div>
              <p className="text-xs text-muted-foreground">📍 Accurate within {location.accuracy?.toFixed(0) || '...'} meters</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <ActionCard icon={<Phone className="text-primary" />} label="Fake Call" sub="Escape situations" onClick={() => setIsFakeCalling(true)} />
              <ActionCard icon={<MessageCircle className="text-green-400" />} label="WhatsApp" sub="Quick share" onClick={() => {
                 const link = `https://wa.me/?text=${encodeURIComponent(`I'm checking in. My location: https://maps.google.com/?q=${location.lat},${location.lng}`)}`;
                 window.open(link, '_blank');
              }} />
              <ActionCard icon={<Mail className="text-orange-400" />} label="Email SOS" sub="Contact alert" onClick={() => {
                const mailto = `mailto:?subject=Emergency&body=I need help. My location: https://maps.google.com/?q=${location.lat},${location.lng}`;
                window.open(mailto, '_blank');
              }} />
              <ActionCard icon={<Map className="text-blue-400" />} label="Live Map" sub="Open tracking" onClick={() => {
                window.open(`https://maps.google.com/?q=${location.lat},${location.lng}`, '_blank');
              }} />
            </div>

            <SafetyTips situation="walking home late at night in a city" />
          </TabsContent>

          <TabsContent value="circle" className="space-y-6 animate-in fade-in slide-in-from-bottom-5">
            <div className="space-y-1">
              <h3 className="text-2xl font-bold font-headline">My Circle 👥</h3>
              <p className="text-sm text-muted-foreground">Add up to 3 trusted contacts</p>
            </div>

            <div className="glass flex items-center justify-between p-4 rounded-2xl">
              <span className="text-xs text-muted-foreground uppercase tracking-wider">Slots used</span>
              <div className="flex items-end gap-1">
                <span className="text-2xl font-headline font-bold">{contacts.length}</span>
                <span className="text-muted-foreground mb-1">/ 3</span>
              </div>
            </div>

            <div className="space-y-3">
              {contacts.map((c, i) => (
                <div key={c.id} className="glass p-4 rounded-2xl flex items-center gap-4">
                  <div className={cn("w-12 h-12 rounded-full flex items-center justify-center font-bold font-headline text-lg", i === 0 ? "bg-primary text-primary-foreground" : i === 1 ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground")}>
                    {c.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-sm">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.rel} • {c.phone}</p>
                  </div>
                  <button 
                    onClick={() => {
                      const updated = contacts.filter(con => con.id !== c.id);
                      setContacts(updated);
                      saveContacts(updated);
                    }}
                    className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              {contacts.length === 0 && (
                <div className="text-center py-10 space-y-3">
                  <div className="w-16 h-16 bg-muted/20 rounded-full flex items-center justify-center mx-auto">
                    <Users className="text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">Your circle is empty. Add someone trusted.</p>
                </div>
              )}
            </div>

            {contacts.length < 3 && (
              <form onSubmit={handleAddContact} className="glass p-6 rounded-[2rem] border-dashed border-2 space-y-4">
                <h4 className="text-sm font-bold text-primary flex items-center gap-2"><UserPlus size={16} /> Add to Circle</h4>
                <div className="grid gap-3">
                  <Input name="cname" placeholder="Contact Name" required className="rounded-xl h-11" />
                  <Input name="cphone" placeholder="Phone Number" required className="rounded-xl h-11" />
                  <Input name="crel" placeholder="Relationship (e.g. Mom, Friend)" required className="rounded-xl h-11" />
                </div>
                <Button type="submit" className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-bold">
                  Add Contact ✅
                </Button>
              </form>
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-6 animate-in fade-in slide-in-from-bottom-5">
            <div className="space-y-1">
              <h3 className="text-2xl font-bold font-headline">Activity Log 📋</h3>
              <p className="text-sm text-muted-foreground">Your recent safety events</p>
            </div>

            <div className="space-y-3">
              {history.map((h) => (
                <div key={h.id} className="glass p-4 rounded-2xl flex gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                    h.type === 'sos' ? "bg-destructive/20 text-destructive" :
                    h.type === 'loc' ? "bg-primary/20 text-primary" :
                    h.type === 'call' ? "bg-green-400/20 text-green-400" : "bg-yellow-400/20 text-yellow-400"
                  )}>
                    {h.type === 'sos' ? <ShieldAlert size={18} /> : 
                     h.type === 'loc' ? <MapPin size={18} /> :
                     h.type === 'call' ? <Phone size={18} /> : <Users size={18} />}
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold text-xs">{h.title}</p>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">{h.desc}</p>
                    <p className="text-[10px] text-muted-foreground/60">🕐 {h.time}</p>
                  </div>
                </div>
              ))}
              {history.length === 0 && (
                <div className="text-center py-10 text-sm text-muted-foreground">No recent activity 📭</div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6 animate-in fade-in slide-in-from-bottom-5">
            <div className="space-y-1">
              <h3 className="text-2xl font-bold font-headline">Settings ⚙️</h3>
              <p className="text-sm text-muted-foreground">Your profile & preferences</p>
            </div>

            <div className="p-8 rounded-[2.5rem] bg-gradient-to-br from-primary/20 to-accent/10 border border-primary/20 text-center space-y-3">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center text-3xl font-bold font-headline mx-auto border-4 border-background">
                {user.name[0].toUpperCase()}
              </div>
              <div>
                <h4 className="text-lg font-bold font-headline">{user.name}</h4>
                <p className="text-sm text-muted-foreground">+91 {user.phone}</p>
              </div>
            </div>

            <div className="space-y-2">
               <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground mb-2 ml-2">Preferences</p>
               <SettingRow icon={<Shield className="text-primary" />} title="Vibrate on SOS" desc="Shake phone during alert" defaultOn />
               <SettingRow icon={<CheckCircle2 className="text-primary" />} title="Alert Sound" desc="Play loud alarm on SOS" defaultOn />
               <SettingRow icon={<MapPin className="text-primary" />} title="Auto Share" desc="Location updates every 30m" />
            </div>

            <div className="space-y-2 mt-8">
               <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-destructive mb-2 ml-2">Danger Zone</p>
               <button 
                  onClick={() => {
                    localStorage.removeItem('sh_user');
                    window.location.reload();
                  }}
                  className="w-full glass p-4 rounded-2xl flex items-center gap-4 hover:bg-destructive/5 transition-colors group"
               >
                  <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center text-destructive group-hover:bg-destructive group-hover:text-white transition-colors">
                    <LogOut size={18} />
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-sm text-destructive">Logout</p>
                    <p className="text-[10px] text-muted-foreground">Sign out of SafeHer</p>
                  </div>
               </button>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 glass border-x-0 border-b-0 py-2 px-6 flex justify-between items-center z-[60] bg-background/95 backdrop-blur-lg safe-area-bottom">
        <NavBtn icon={<Shield size={22} />} label="Home" active={activeTab === 'home'} onClick={() => setActiveTab('home')} />
        <NavBtn icon={<Users size={22} />} label="Circle" active={activeTab === 'circle'} onClick={() => setActiveTab('circle')} />
        <NavBtn icon={<History size={22} />} label="History" active={activeTab === 'history'} onClick={() => setActiveTab('history')} />
        <NavBtn icon={<SettingsIcon size={22} />} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
      </nav>
    </div>
  );
}

function ActionCard({ icon, label, sub, onClick }: { icon: React.ReactNode; label: string; sub: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="glass p-4 rounded-2xl flex flex-col items-center gap-2 hover:border-primary/50 active:scale-95 transition-all text-center">
      <div className="text-2xl mb-1">{icon}</div>
      <p className="text-xs font-bold leading-none">{label}</p>
      <p className="text-[10px] text-muted-foreground leading-none">{sub}</p>
    </button>
  );
}

function NavBtn({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={cn("flex flex-col items-center gap-1 p-2 transition-all", active ? "text-primary" : "text-muted-foreground")}>
      <div className={cn("transition-transform", active && "scale-110 drop-shadow-[0_0_8px_rgba(192,132,252,0.5)]")}>{icon}</div>
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
    </button>
  );
}

function SettingRow({ icon, title, desc, defaultOn }: { icon: React.ReactNode; title: string; desc: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(!!defaultOn);
  return (
    <div className="glass p-4 rounded-2xl flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center">{icon}</div>
        <div>
          <p className="font-bold text-xs">{title}</p>
          <p className="text-[10px] text-muted-foreground">{desc}</p>
        </div>
      </div>
      <button 
        onClick={() => setOn(!on)}
        className={cn("w-10 h-5 rounded-full relative transition-colors", on ? "bg-primary" : "bg-muted/30")}
      >
        <div className={cn("absolute top-1 w-3 h-3 bg-white rounded-full transition-all", on ? "right-1" : "left-1")} />
      </button>
    </div>
  );
}

const ShieldAlert = ({ size, className }: { size?: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);