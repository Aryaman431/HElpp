"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useNavigate } from "@/lib/router";
import { Loader2, Plus, Users, Calendar, CheckCircle2, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/ranks";

const OrgDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [org, setOrg] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user) return;
    const { data: o } = await supabase.from("organizations").select("*").eq("owner_id", user.id).maybeSingle();
    if (!o) { navigate("/org/new"); return; }
    setOrg(o);
    document.title = `${o.name} — Impacto`;
    const { data: e } = await supabase.from("events")
      .select("*, event_signups(id,user_id,status)")
      .eq("organization_id", o.id)
      .order("starts_at", { ascending: false });
    setEvents(e ?? []);
    setLoading(false);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this event?")) return;
    const { error } = await supabase.from("events").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Event deleted");
    load();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-stone"><Loader2 className="w-8 h-8 animate-spin text-amber" /></div>;

  return (
    <div className="min-h-screen bg-stone">
      <Navbar />
      <main className="pt-28 pb-20">
        <div className="container max-w-6xl space-y-8">
          <div className="glass-card p-8 flex flex-col md:flex-row items-start md:items-center gap-6 justify-between">
            <div className="space-y-2">
              <span className="eyebrow">Your organization</span>
              <h1 className="text-3xl md:text-4xl font-bold text-navy">{org.name}</h1>
              {org.city && <p className="text-muted-foreground">📍 {org.city}</p>}
              {org.description && <p className="text-foreground/80 max-w-xl">{org.description}</p>}
            </div>
            <Button asChild className="bg-navy text-stone hover:bg-navy-soft rounded-full">
              <Link href="/org/events/new"><Plus className="w-4 h-4 mr-2" /> Post new event</Link>
            </Button>
          </div>

          <section className="space-y-4">
            <div className="flex items-end justify-between">
              <h2 className="text-2xl font-bold text-navy">Your events ({events.length})</h2>
            </div>
            {events.length === 0 ? (
              <div className="glass-card p-12 text-center space-y-3">
                <Calendar className="w-10 h-10 mx-auto text-amber" />
                <p className="text-muted-foreground">No events yet. Post your first one to get started.</p>
                <Button asChild className="bg-navy text-stone hover:bg-navy-soft rounded-full">
                  <Link href="/org/events/new"><Plus className="w-4 h-4 mr-2" /> Post event</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {events.map(e => {
                  const active = (e.event_signups ?? []).filter((s: any) => s.status !== "cancelled").length;
                  return (
                    <div key={e.id} className="glass-card p-5 flex flex-col md:flex-row md:items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full ${CATEGORY_COLORS[e.category]}`}>{CATEGORY_LABELS[e.category]}</span>
                          {e.status === "completed" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                        </div>
                        <Link href={`/events/${e.id}`} className="font-bold text-navy hover:text-amber truncate block">{e.title}</Link>
                        <p className="text-xs text-muted-foreground">{format(new Date(e.starts_at), "MMM d, yyyy · h:mma")} · {e.location_name}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <div className="flex items-center gap-1 text-navy font-mono font-bold"><Users className="w-3.5 h-3.5" /> {active}/{e.max_volunteers}</div>
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Signups</p>
                        </div>
                        <Button asChild variant="outline" size="sm" className="rounded-full">
                          <Link href={`/org/events/${e.id}/manage`}>Manage</Link>
                        </Button>
                        <Button onClick={() => handleDelete(e.id)} variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 rounded-full">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default OrgDashboard;
