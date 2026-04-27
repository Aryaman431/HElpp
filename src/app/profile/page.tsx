"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { progressToNext } from "@/lib/ranks";
import { Loader2, Save } from "lucide-react";
import { z } from "zod";

const schema = z.object({
  display_name: z.string().trim().min(2).max(60),
  city: z.string().trim().max(100).optional().or(z.literal("")),
  bio: z.string().trim().max(500).optional().or(z.literal("")),
});

const Profile = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ display_name: "", city: "", bio: "" });
  const [stats, setStats] = useState({ total_hours: 0, rank_level: 1 });

  useEffect(() => {
    document.title = "Your Profile — Impacto";
    if (!user) return;
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data) {
        setForm({ display_name: data.display_name ?? "", city: data.city ?? "", bio: data.bio ?? "" });
        setStats({ total_hours: data.total_hours, rank_level: data.rank_level });
      }
      setLoading(false);
    });
  }, [user]);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      display_name: parsed.data.display_name,
      city: parsed.data.city || null,
      bio: parsed.data.bio || null,
    }).eq("id", user!.id);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Profile saved");
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-stone"><Loader2 className="w-8 h-8 animate-spin text-amber" /></div>;

  const { current } = progressToNext(stats.total_hours);
  const Icon = current.icon;

  return (
    <div className="min-h-screen bg-stone">
      <Navbar />
      <main className="pt-28 pb-20">
        <div className="container max-w-3xl space-y-8">
          <div className="space-y-2">
            <span className="eyebrow">Your profile</span>
            <h1 className="text-4xl font-bold text-navy">Profile card</h1>
          </div>

          {/* Visible card */}
          <div className="glass-card p-8 relative overflow-hidden">
            <div className={`absolute -top-20 -right-20 w-64 h-64 rounded-full bg-gradient-to-br ${current.color} opacity-20 blur-2xl`} />
            <div className="relative flex items-center gap-6">
              <div className={`w-24 h-24 rounded-3xl bg-gradient-to-br ${current.color} flex items-center justify-center shadow-lg flex-shrink-0`}>
                <Icon className="w-12 h-12 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-mono text-xs uppercase tracking-widest text-amber">{current.name} · Lvl {current.level}</p>
                <h2 className="text-3xl font-bold text-navy truncate">{form.display_name || "Your name"}</h2>
                {form.city && <p className="text-sm text-muted-foreground">📍 {form.city}</p>}
                <div className="mt-3 flex gap-6">
                  <div><p className="text-xl font-bold text-navy font-mono">{stats.total_hours}</p><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Hours</p></div>
                  <div><p className="text-xl font-bold text-navy font-mono">L{stats.rank_level}</p><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Rank</p></div>
                </div>
              </div>
            </div>
            {form.bio && <p className="mt-6 text-foreground/80 italic">"{form.bio}"</p>}
          </div>

          {/* Edit form */}
          <form onSubmit={onSave} className="glass-card p-6 space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-widest text-amber">Edit profile</h3>
            <div className="space-y-1.5">
              <Label htmlFor="display_name">Display name</Label>
              <Input id="display_name" value={form.display_name} onChange={e => setForm({ ...form, display_name: e.target.value })} maxLength={60} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} maxLength={100} placeholder="Bengaluru" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bio">Bio</Label>
              <Textarea id="bio" value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} maxLength={500} rows={3} placeholder="What you care about..." />
            </div>
            <Button type="submit" disabled={saving} className="bg-navy text-stone hover:bg-navy-soft rounded-full">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4 mr-2" /> Save changes</>}
            </Button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Profile;
