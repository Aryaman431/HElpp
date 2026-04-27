"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { progressToNext, getRank } from "@/lib/ranks";
import { EventCard, EventCardData } from "@/components/EventCard";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Sparkles, TrendingUp, Award, Calendar, Building2, Loader2, Gift } from "lucide-react";
import { format } from "date-fns";

interface Profile {
  display_name: string;
  total_hours: number;
  rank_level: number;
  city: string | null;
  bio: string | null;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const [past, setPast] = useState<any[]>([]);
  const [hasOrg, setHasOrg] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Dashboard — Impacto";
    if (!user) return;
    
    // Dummy Data
    setProfile({
      display_name: "Test Volunteer",
      total_hours: 8,
      rank_level: 2,
      city: "Mumbai, India",
      bio: "Passionate about the environment."
    });
    setHasOrg(true);
    
    const dummyUpcoming = [
      {
        id: "dummy-1",
        title: "Beach Cleanup Drive",
        description: "Join us for a massive beach cleanup.",
        category: "environment",
        location_name: "Juhu Beach",
        starts_at: new Date(Date.now() + 86400000 * 2).toISOString(),
        hours_credit: 3,
        image_url: "https://images.unsplash.com/photo-1618477461853-cf6ed80fbea5?w=800&fit=crop",
        organizations: { name: "Green Earth Initiative" },
        _signupStatus: "registered",
        _hoursAwarded: 0
      }
    ];
    
    const dummyPast = [
      {
        id: "dummy-4",
        title: "Tree Plantation",
        starts_at: new Date(Date.now() - 86400000 * 5).toISOString(),
        _signupStatus: "attended",
        _hoursAwarded: 3
      },
      {
        id: "dummy-5",
        title: "Animal Shelter Helper",
        starts_at: new Date(Date.now() - 86400000 * 10).toISOString(),
        _signupStatus: "attended",
        _hoursAwarded: 5
      }
    ];

    setUpcoming(dummyUpcoming);
    setPast(dummyPast);
    setLoading(false);
  }, [user]);

  if (loading || !profile) {
    return <div className="min-h-screen flex items-center justify-center bg-stone"><Loader2 className="w-8 h-8 animate-spin text-amber" /></div>;
  }

  const { current, next, percent, toNext } = progressToNext(profile.total_hours);
  const Icon = current.icon;

  return (
    <div className="min-h-screen bg-stone">
      <Navbar />
      <main className="pt-28 pb-20">
        <div className="container max-w-6xl space-y-8">
          {/* Hero card */}
          <div className="glass-card p-8 md:p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-amber/10 blur-3xl pointer-events-none" />
            <div className="relative grid md:grid-cols-3 gap-8 items-center">
              <div className="space-y-2">
                <span className="eyebrow">Welcome back</span>
                <h1 className="text-4xl font-bold text-navy">Hi, {profile.display_name}</h1>
                {profile.city && <p className="text-muted-foreground">📍 {profile.city}</p>}
              </div>
              <div className="md:col-span-2">
                <div className="glass p-6 rounded-2xl">
                  <div className="flex items-center gap-4 mb-4">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${current.color} flex items-center justify-center shadow-lg`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-mono text-xs uppercase tracking-widest text-amber">Current rank</p>
                      <p className="text-2xl font-bold text-navy">{current.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-navy font-mono">{profile.total_hours}</p>
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">Hours</p>
                    </div>
                  </div>
                  {next ? (
                    <>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-amber transition-all duration-700" style={{ width: `${percent}%` }} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-2 font-mono uppercase tracking-wider">
                        {toNext} hrs to <span className="text-amber font-semibold">{next.name}</span>
                      </p>
                    </>
                  ) : (
                    <p className="text-amber font-semibold text-sm">🎉 Max rank achieved — you're Vanguard!</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Quick stats */}
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { i: TrendingUp, l: "Upcoming events", v: upcoming.length },
              { i: Award, l: "Completed", v: past.filter((e: any) => e._signupStatus === "attended").length },
              { i: Sparkles, l: "Rank level", v: profile.rank_level },
            ].map(s => (
              <div key={s.l} className="glass-card p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber/15 text-amber flex items-center justify-center"><s.i className="w-5 h-5" /></div>
                <div>
                  <p className="text-2xl font-bold text-navy font-mono">{s.v}</p>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{s.l}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div className="grid md:grid-cols-2 gap-4">
            <Link href="/rewards" className="glass-card p-6 flex items-center gap-4 lift">
              <div className="w-12 h-12 rounded-xl bg-gradient-amber text-white flex items-center justify-center"><Gift className="w-5 h-5" /></div>
              <div>
                <p className="font-bold text-navy">Browse rewards</p>
                <p className="text-sm text-muted-foreground">See what your hours can unlock</p>
              </div>
            </Link>
            <Link href={hasOrg ? "/org" : "/org/new"} className="glass-card p-6 flex items-center gap-4 lift">
              <div className="w-12 h-12 rounded-xl bg-navy text-stone flex items-center justify-center"><Building2 className="w-5 h-5" /></div>
              <div>
                <p className="font-bold text-navy">{hasOrg ? "My Organization" : "Become an Organization"}</p>
                <p className="text-sm text-muted-foreground">{hasOrg ? "Post and manage events" : "Post events for your NGO"}</p>
              </div>
            </Link>
          </div>

          {/* Upcoming */}
          <section className="space-y-4">
            <div className="flex items-end justify-between">
              <div className="space-y-1">
                <span className="eyebrow">Upcoming</span>
                <h2 className="text-2xl font-bold text-navy">Your next events</h2>
              </div>
              <Button asChild variant="ghost" size="sm" className="hover:bg-white/60"><Link href="/explore">Find more</Link></Button>
            </div>
            {upcoming.length === 0 ? (
              <div className="glass-card p-8 text-center text-muted-foreground space-y-3">
                <Calendar className="w-8 h-8 mx-auto text-amber" />
                <p>No upcoming events yet. <Link href="/explore" className="text-amber font-semibold hover:underline">Find a cause</Link> for this weekend.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {upcoming.map((e: EventCardData) => <EventCard key={e.id} event={e} />)}
              </div>
            )}
          </section>

          {/* History */}
          {past.length > 0 && (
            <section className="space-y-4">
              <div className="space-y-1">
                <span className="eyebrow">History</span>
                <h2 className="text-2xl font-bold text-navy">Your impact log</h2>
              </div>
              <div className="glass-card divide-y divide-border/40">
                {past.map((e: any) => (
                  <div key={e.id} className="p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-mono font-bold">
                      {e._signupStatus === "attended" ? "✓" : "·"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link href={`/events/${e.id}`} className="font-semibold text-navy hover:text-amber truncate block">{e.title}</Link>
                      <p className="text-xs text-muted-foreground">{format(new Date(e.starts_at), "MMM d, yyyy")}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-bold text-navy">+{e._hoursAwarded || 0}h</p>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{e._signupStatus}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;
