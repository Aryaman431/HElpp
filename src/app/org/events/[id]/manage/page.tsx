"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useNavigate } from "@/lib/router";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

const EventManage = () => {
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState<any>(null);
  const [signups, setSignups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!id || !user) return;
    const { data: e } = await supabase.from("events").select("*, organizations!inner(owner_id)").eq("id", id).maybeSingle();
    if (!e || e.organizations.owner_id !== user.id) { navigate("/org"); return; }
    setEvent(e);
    document.title = `Manage: ${e.title} — Impacto`;
    const { data: s } = await supabase.from("event_signups").select("*, profiles(display_name,city,total_hours,rank_level)").eq("event_id", id).order("created_at");
    setSignups(s ?? []);
    setLoading(false);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id, user]);

  const markAttended = async (signupId: string, hours: number) => {
    const { error } = await supabase.from("event_signups").update({ status: "attended", hours_awarded: hours }).eq("id", signupId);
    if (error) { toast.error(error.message); return; }
    toast.success("Marked as attended — hours awarded!");
    load();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-stone"><Loader2 className="w-8 h-8 animate-spin text-amber" /></div>;

  return (
    <div className="min-h-screen bg-stone">
      <Navbar />
      <main className="pt-28 pb-20">
        <div className="container max-w-4xl space-y-6">
          <Link href="/org" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-navy">
            <ArrowLeft className="w-4 h-4" /> Back to organization
          </Link>
          <div>
            <span className="eyebrow">Manage event</span>
            <h1 className="text-3xl font-bold text-navy">{event.title}</h1>
            <p className="text-muted-foreground">{signups.length} total signups · Award hours to mark attendance.</p>
          </div>

          {signups.length === 0 ? (
            <div className="glass-card p-12 text-center text-muted-foreground">No signups yet.</div>
          ) : (
            <div className="glass-card divide-y divide-border/40">
              {signups.map(s => (
                <div key={s.id} className="p-4 flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-navy">{s.profiles?.display_name ?? "Volunteer"}</p>
                    <p className="text-xs text-muted-foreground">
                      Lvl {s.profiles?.rank_level ?? 1} · {s.profiles?.total_hours ?? 0} hrs total
                      {s.profiles?.city && ` · ${s.profiles.city}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">{s.status}</span>
                    {s.status === "attended" ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 text-sm font-semibold">
                        <CheckCircle2 className="w-4 h-4" /> +{s.hours_awarded}h
                      </span>
                    ) : s.status === "registered" ? (
                      <Button onClick={() => markAttended(s.id, event.hours_credit)} size="sm" className="rounded-full bg-navy text-stone hover:bg-navy-soft">
                        Award {event.hours_credit}h
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default EventManage;
