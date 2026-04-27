"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EventCard, EventCardData } from "@/components/EventCard";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import { RANKS } from "@/lib/ranks";
import { ArrowRight, MapPin, Award, Gift, TrendingUp, Sparkles, Heart, Users, Zap } from "lucide-react";
import heroImg from "@/assets/hero-volunteers.jpg";
import mapImg from "@/assets/map-illustration.jpg";

const Index = () => {
  const [events, setEvents] = useState<EventCardData[]>([]);

  useEffect(() => {
    document.title = "Impacto — Volunteer locally across India. Get rewarded for impact.";
    const meta = document.querySelector('meta[name="description"]') || (() => {
      const m = document.createElement("meta"); m.setAttribute("name", "description"); document.head.appendChild(m); return m;
    })();
    meta.setAttribute("content", "India's platform for local volunteering. Discover causes near you, climb the ranks, and unlock exclusive brand rewards. Built for changemakers across India.");

    supabase.from("events")
      .select("id,title,description,category,location_name,starts_at,hours_credit,max_volunteers,image_url, organizations(name, logo_url)")
      .eq("status", "published")
      .order("starts_at", { ascending: true })
      .limit(6)
      .then(({ data }) => setEvents((data as EventCardData[]) ?? []));
  }, []);

  return (
    <div className="min-h-screen bg-stone overflow-x-hidden">
      <Navbar />

      {/* HERO */}
      <header className="relative pt-32 md:pt-40 pb-20 md:pb-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero pointer-events-none" />
        <div className="blob -top-40 -right-40 w-[520px] h-[520px] bg-amber/20" />
        <div className="blob -bottom-52 -left-44 w-[560px] h-[560px] bg-navy/15" style={{ animationDelay: "-6s" }} />
        <div className="blob top-1/3 left-1/2 w-[300px] h-[300px] bg-amber/10" style={{ animationDelay: "-3s" }} />

        <div className="container relative">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-8 animate-fade-in-up">
              <div className="glass-pill px-4 py-1.5 group">
                <Sparkles className="w-3.5 h-3.5 text-amber mr-2 group-hover:rotate-12 transition-transform" />
                <span className="text-xs font-mono uppercase tracking-wider text-navy">Made in India · Google Solution Challenge 2026</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-navy leading-[0.95] text-balance">
                Your hours are the<br />
                <span className="relative inline-block">
                  <span className="text-gradient-amber">currency of change</span>
                  <span className="absolute -bottom-2 left-0 right-0 h-3 bg-amber/30 -z-10 rounded-full" />
                </span>.
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed">
                Find volunteering opportunities across India — from Mumbai to Guwahati. Build your reputation through ranks,
                and unlock real rewards from brands you love. Every hour counts twice.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button asChild size="lg" className="h-14 px-8 bg-navy text-stone hover:bg-navy-soft rounded-full font-semibold text-base shadow-card hover:shadow-amber hover:-translate-y-0.5 transition-all">
                  <Link href="/explore">
                    <MapPin className="w-5 h-5 mr-2" /> Find Causes Near You
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-14 px-8 rounded-full border-navy/20 hover:bg-white/60 hover:border-amber/40 font-semibold text-base transition-all">
                  <Link href="/ranks">View the Ranks <ArrowRight className="w-5 h-5 ml-2" /></Link>
                </Button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 pt-8 max-w-lg">
                {[
                  { v: "12k+", l: "Volunteers" },
                  { v: "340", l: "Live Events" },
                  { v: "₹4.2L", l: "Rewards Unlocked" },
                ].map((s, i) => (
                  <Reveal key={s.l} delay={i * 100} className="space-y-1">
                    <div className="text-2xl md:text-3xl font-bold text-navy font-mono">{s.v}</div>
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.l}</div>
                  </Reveal>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 relative">
              <div className="relative animate-fade-in-up" style={{ animationDelay: "0.15s", opacity: 0 }}>
                <div className="glass-card p-3 shadow-glass hover:shadow-amber transition-shadow duration-700">
                  <img
                    src={heroImg.src}
                    alt="Volunteers planting trees together at sunrise"
                    width={1280} height={1280}
                    className="rounded-xl w-full h-[420px] object-cover"
                  />
                </div>
                {/* Floating cards */}
                <div className="absolute -top-6 -left-6 glass-card p-4 max-w-[200px] animate-float" style={{ animationDelay: "0.5s" }}>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-8 h-8 rounded-full bg-gradient-amber flex items-center justify-center animate-pulse-glow">
                      <Award className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-mono text-xs uppercase tracking-wider text-amber">Rank up!</span>
                  </div>
                  <p className="text-sm font-semibold text-navy">You reached Beacon ✨</p>
                </div>
                <div className="absolute -bottom-6 -right-6 glass-card p-4 max-w-[220px] animate-float" style={{ animationDelay: "1.2s" }}>
                  <div className="flex items-center gap-2 mb-2">
                    <Gift className="w-4 h-4 text-amber" />
                    <span className="font-mono text-xs uppercase tracking-wider text-amber">Reward unlocked</span>
                  </div>
                  <p className="text-sm font-semibold text-navy">20% off Zomato</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Code: IMPACTO20</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* HOW IT WORKS */}
      <section className="py-20 md:py-28 relative">
        <div className="container">
          <Reveal className="text-center mb-16 space-y-3">
            <span className="eyebrow">How Impacto works</span>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-navy">Three steps. Real impact.</h2>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: MapPin, title: "Discover nearby", desc: "Open the map, filter by cause, find events happening this weekend in your neighborhood.", num: "01" },
              { icon: Heart, title: "Show up & contribute", desc: "Join an event, give your time, get verified hours from the organization.", num: "02" },
              { icon: Gift, title: "Get rewarded", desc: "Climb ranks, unlock exclusive brand coupons. Your impact pays you back.", num: "03" },
            ].map((s, i) => (
              <Reveal key={i} delay={i * 120} className="group">
                <div className="glass-card p-8 lift relative h-full">
                  <span className="absolute top-6 right-6 font-mono text-xs uppercase tracking-widest text-amber">{s.num}</span>
                  <div className="w-12 h-12 rounded-xl bg-gradient-amber flex items-center justify-center mb-5 shadow-amber group-hover:rotate-6 group-hover:scale-110 transition-transform duration-500">
                    <s.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-navy mb-2">{s.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* RANKS LADDER */}
      <section className="py-20 md:py-28 bg-gradient-to-b from-transparent via-white/40 to-transparent relative">
        <div className="blob top-10 right-10 w-[300px] h-[300px] bg-amber/10" />
        <div className="container relative">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <Reveal variant="left" className="lg:col-span-5 space-y-6">
              <span className="eyebrow">The Rank System</span>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-navy">From Spark to Vanguard.</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Every verified hour moves you up. Higher ranks unlock better rewards, exclusive events,
                and recognition in your community.
              </p>
              <Button asChild size="lg" className="bg-navy text-stone hover:bg-navy-soft rounded-full hover:-translate-y-0.5 hover:shadow-amber transition-all">
                <Link href="/ranks">See all ranks <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
            </Reveal>
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {RANKS.map((r, i) => (
                <Reveal key={r.level} delay={i * 70} variant="scale">
                  <div className="glass-card p-4 lift group h-full">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${r.color} flex items-center justify-center mb-3 shadow-md group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500`}>
                      <r.icon className="w-5 h-5 text-white" />
                    </div>
                    <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Lvl {r.level}</p>
                    <p className="font-bold text-navy">{r.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{r.minHours}+ hrs</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* MAP / NEARBY */}
      <section className="py-20 md:py-28">
        <div className="container">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <Reveal variant="right" className="lg:col-span-6 lg:order-2 space-y-6">
              <span className="eyebrow">Hyperlocal discovery</span>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-navy">Causes that are walking distance away.</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                We pinpoint volunteering events on an interactive map of India, so you can join something today —
                not next month, not someday.
              </p>
              <ul className="space-y-3">
                {[
                  { i: Zap, t: "Real-time event pins on a live map" },
                  { i: TrendingUp, t: "Filter by category, distance, and hours" },
                  { i: Users, t: "See how many others are joining" },
                ].map((it, i) => (
                  <li key={i} className="flex items-center gap-3 group">
                    <div className="w-8 h-8 rounded-lg bg-amber/15 text-amber flex items-center justify-center group-hover:bg-amber group-hover:text-white group-hover:scale-110 transition-all"><it.i className="w-4 h-4" /></div>
                    <span className="text-sm font-medium text-navy">{it.t}</span>
                  </li>
                ))}
              </ul>
              <Button asChild size="lg" variant="outline" className="rounded-full border-navy/20 hover:bg-white/60 hover:border-amber/40 transition-all">
                <Link href="/explore">Open the map <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
            </Reveal>
            <Reveal variant="left" className="lg:col-span-6 lg:order-1">
              <div className="glass-card p-3 lift">
                <img src={mapImg.src} alt="Map of nearby volunteer opportunities" loading="lazy" width={1280} height={720} className="rounded-xl w-full" />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* PARTNER BRANDS — marquee */}
      <section className="py-16 bg-navy text-stone overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-transparent to-navy z-10 pointer-events-none" />
        <div className="container">
          <div className="text-center mb-10 space-y-2">
            <span className="font-mono text-xs uppercase tracking-widest text-amber">Reward partners</span>
            <h3 className="text-2xl md:text-3xl font-bold">Brands that reward your impact</h3>
          </div>
        </div>
        <div className="relative w-full overflow-hidden">
          <div className="flex gap-16 w-max animate-marquee">
            {[...Array(2)].flatMap((_, dup) =>
              ["Zomato", "Tata", "Flipkart", "Swiggy", "Ola", "Myntra", "Paytm", "Nykaa"].map(b => (
                <span key={`${dup}-${b}`} className="text-2xl md:text-3xl font-bold tracking-tight opacity-70 hover:opacity-100 hover:text-amber transition-colors whitespace-nowrap">
                  {b}
                </span>
              ))
            )}
          </div>
        </div>
      </section>

      {/* FEATURED EVENTS */}
      <section className="py-20 md:py-28">
        <div className="container">
          <Reveal className="flex items-end justify-between mb-12">
            <div className="space-y-3">
              <span className="eyebrow">Active opportunities</span>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-navy">Happening near you.</h2>
            </div>
            <Button asChild variant="ghost" className="hidden md:flex hover:bg-white/60">
              <Link href="/explore" className="story-link">See all <ArrowRight className="w-4 h-4 ml-2" /></Link>
            </Button>
          </Reveal>
          {events.length === 0 ? (
            <Reveal>
              <div className="glass-card p-12 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-amber/15 text-amber flex items-center justify-center animate-pulse-glow">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-navy">Be the first to post a cause</h3>
                <p className="text-muted-foreground max-w-md mx-auto">No events yet in this region. Sign up your organization and post the first one — your community is waiting.</p>
                <Button asChild className="bg-navy text-stone hover:bg-navy-soft rounded-full hover:shadow-amber hover:-translate-y-0.5 transition-all">
                  <Link href="/auth?mode=signup">Get started</Link>
                </Button>
              </div>
            </Reveal>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((e, i) => (
                <Reveal key={e.id} delay={i * 80}>
                  <EventCard event={e} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 md:py-28">
        <div className="container">
          <Reveal variant="scale">
            <div className="glass-card p-12 md:p-20 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-amber opacity-10 pointer-events-none animate-gradient-shift bg-[length:200%_200%]" />
              <div className="blob -top-20 -right-20 w-[300px] h-[300px] bg-amber/30" />
              <div className="blob -bottom-20 -left-20 w-[300px] h-[300px] bg-navy/20" style={{ animationDelay: "-4s" }} />
              <div className="relative space-y-6 max-w-2xl mx-auto">
                <span className="eyebrow">Your move</span>
                <h2 className="text-4xl md:text-6xl font-bold tracking-tight text-navy">
                  One Saturday. One <span className="text-gradient-amber">spark</span>.
                </h2>
                <p className="text-lg text-muted-foreground">
                  Sign up free. Join your first cause this weekend. Earn your first reward by next month.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                  <Button asChild size="lg" className="h-14 px-8 bg-navy text-stone hover:bg-navy-soft rounded-full font-semibold text-base shadow-card hover:shadow-amber hover:-translate-y-0.5 transition-all">
                    <Link href="/auth?mode=signup">Create free account</Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="h-14 px-8 rounded-full border-navy/20 hover:bg-white/60 hover:border-amber/40 font-semibold text-base transition-all">
                    <Link href="/explore">Explore first</Link>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
