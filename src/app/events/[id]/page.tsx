"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useNavigate } from "@/lib/router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import dynamic from "next/dynamic";

const MapView = dynamic(() => import("@/components/MapView").then(m => m.MapView), { ssr: false });
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { toast } from "sonner";
import { CATEGORY_LABELS, CATEGORY_COLORS } from "@/lib/ranks";
import { Calendar, MapPin, Clock, Users, ArrowLeft, Loader2, CheckCircle2, X, Building2 } from "lucide-react";

const EventDetail = () => {
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState<any>(null);
  const [signupCount, setSignupCount] = useState(0);
  const [mySignup, setMySignup] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  const load = async () => {
    if (!id) return;
    const { data } = await supabase.from("events")
      .select("*, organizations(id,name,logo_url,description,verified)")
      .eq("id", id).maybeSingle();
    setEvent(data);
    if (data) document.title = `${data.title} — Impacto`;

    const { count } = await supabase.from("event_signups").select("*", { count: "exact", head: true })
      .eq("event_id", id).neq("status", "cancelled");
    setSignupCount(count ?? 0);

    if (user) {
      const { data: s } = await supabase.from("event_signups").select("*").eq("event_id", id).eq("user_id", user.id).maybeSingle();
      setMySignup(s);
    }
    setLoading(false);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id, user]);

  const handleJoin = async () => {
    if (!user) { navigate(`/auth?redirect=/events/${id}`); return; }
    setActing(true);
    const { error } = await supabase.from("event_signups").insert({ event_id: id!, user_id: user.id });
    setActing(false);
    if (error) { toast.error(error.message); return; }
    toast.success("You're in! See you there.");
    load();
  };

  const handleCancel = async () => {
    if (!mySignup) return;
    setActing(true);
    const { error } = await supabase.from("event_signups").delete().eq("id", mySignup.id);
    setActing(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Signup cancelled");
    load();
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-stone"><Loader2 className="w-8 h-8 animate-spin text-amber" /></div>;
  }
  if (!event) {
    return (
      <div className="min-h-screen bg-stone">
        <Navbar />
        <div className="pt-32 container text-center space-y-4">
          <h1 className="text-3xl font-bold text-navy">Event not found</h1>
          <Button asChild variant="outline" className="rounded-full"><Link href="/explore"><ArrowLeft className="w-4 h-4 mr-2" /> Back to explore</Link></Button>
        </div>
      </div>
    );
  }

  const isFull = signupCount >= event.max_volunteers;
  const isJoined = mySignup && mySignup.status !== "cancelled";

  return (
    <div className="min-h-screen bg-stone">
      <Navbar />
      <main className="pt-28 pb-20">
        <div className="container max-w-6xl">
          <Link href="/explore" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-navy mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to explore
          </Link>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-muted shadow-card">
                {event.image_url ? (
                  <img src={event.image_url} alt={event.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-amber/20 via-stone to-navy/10 flex items-center justify-center">
                    <span className="font-mono text-sm uppercase tracking-widest text-navy/40">No image</span>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <span className={`text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full ${CATEGORY_COLORS[event.category] ?? CATEGORY_COLORS.other}`}>
                    {CATEGORY_LABELS[event.category]}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber/15 text-amber">
                    +{event.hours_credit} hrs credit
                  </span>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-navy">{event.title}</h1>
                {event.organizations && (
                  <Link href={`/org/${event.organizations.id}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-navy">
                    <Building2 className="w-4 h-4" /> by <span className="font-semibold text-navy">{event.organizations.name}</span>
                    {event.organizations.verified && <CheckCircle2 className="w-4 h-4 text-amber" />}
                  </Link>
                )}
              </div>

              <div className="glass-card p-6 space-y-3">
                <h2 className="font-mono text-xs uppercase tracking-widest text-amber">About this event</h2>
                <p className="text-foreground leading-relaxed whitespace-pre-wrap">{event.description}</p>
              </div>

              <div className="glass-card p-6 space-y-4">
                <h2 className="font-mono text-xs uppercase tracking-widest text-amber">Location</h2>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-amber flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-navy">{event.location_name}</p>
                    {event.address && <p className="text-sm text-muted-foreground">{event.address}</p>}
                  </div>
                </div>
                <MapView events={[{ id: event.id, title: event.title, latitude: event.latitude, longitude: event.longitude, location_name: event.location_name }]} height="280px" />
              </div>
            </div>

            <aside className="space-y-4">
              <div className="glass-card p-6 space-y-5 sticky top-28">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <Calendar className="w-4 h-4 text-amber flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-navy">{format(new Date(event.starts_at), "EEEE, MMM d")}</p>
                      <p className="text-muted-foreground text-xs">{format(new Date(event.starts_at), "h:mma")} – {format(new Date(event.ends_at), "h:mma")}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Clock className="w-4 h-4 text-amber flex-shrink-0" />
                    <p className="text-navy"><span className="font-semibold">+{event.hours_credit} hours</span> volunteer credit</p>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Users className="w-4 h-4 text-amber flex-shrink-0" />
                    <p className="text-navy"><span className="font-semibold">{signupCount}/{event.max_volunteers}</span> volunteers signed up</p>
                  </div>
                </div>

                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-amber" style={{ width: `${Math.min(100, (signupCount / event.max_volunteers) * 100)}%` }} />
                </div>

                {isJoined ? (
                  <div className="space-y-2">
                    <div className="glass-card p-3 bg-emerald-50/60 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      <span className="font-semibold text-emerald-800 text-sm">You're going!</span>
                    </div>
                    <Button onClick={handleCancel} disabled={acting} variant="outline" className="w-full rounded-full text-destructive border-destructive/30 hover:bg-destructive/5">
                      {acting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><X className="w-4 h-4 mr-2" /> Cancel signup</>}
                    </Button>
                  </div>
                ) : isFull ? (
                  <Button disabled className="w-full rounded-full">Event full</Button>
                ) : (
                  <Button onClick={handleJoin} disabled={acting} className="w-full h-12 rounded-full bg-navy text-stone hover:bg-navy-soft font-semibold">
                    {acting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Sign me up"}
                  </Button>
                )}
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default EventDetail;
