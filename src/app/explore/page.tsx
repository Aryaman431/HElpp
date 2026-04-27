"use client";

import { useEffect, useState, useMemo } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EventCard, EventCardData } from "@/components/EventCard";
import dynamic from "next/dynamic";

const MapView = dynamic(() => import("@/components/MapView").then(m => m.MapView), { ssr: false });
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABELS } from "@/lib/ranks";
import { Search, Loader2, MapIcon, LayoutGrid } from "lucide-react";

interface FullEvent extends EventCardData {
  latitude: number;
  longitude: number;
}

const Explore = () => {
  const [events, setEvents] = useState<FullEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [view, setView] = useState<"grid" | "map">("grid");

  useEffect(() => {
    document.title = "Explore Causes — Impacto";
    
    const DUMMY_EVENTS: FullEvent[] = [
      {
        id: "dummy-1",
        title: "Beach Cleanup Drive",
        description: "Join us for a massive beach cleanup at Juhu Beach. Gloves and bags will be provided.",
        category: "environment",
        location_name: "Juhu Beach, Mumbai",
        starts_at: new Date(Date.now() + 86400000 * 2).toISOString(),
        hours_credit: 3,
        max_volunteers: 50,
        image_url: "https://images.unsplash.com/photo-1618477461853-cf6ed80fbea5?w=800&fit=crop",
        latitude: 19.0988,
        longitude: 72.8278,
        organizations: { name: "Green Earth Initiative", logo_url: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=200&h=200&fit=crop" }
      },
      {
        id: "dummy-2",
        title: "Slum Education Camp",
        description: "Teaching basic mathematics and English to underprivileged kids.",
        category: "education",
        location_name: "Dharavi, Mumbai",
        starts_at: new Date(Date.now() + 86400000 * 5).toISOString(),
        hours_credit: 4,
        max_volunteers: 20,
        image_url: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&fit=crop",
        latitude: 19.0380,
        longitude: 72.8538,
        organizations: { name: "Green Earth Initiative", logo_url: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=200&h=200&fit=crop" }
      },
      {
        id: "dummy-3",
        title: "Animal Shelter Helping Hand",
        description: "Helped feed and clean stray dogs at the local shelter.",
        category: "animals",
        location_name: "Andheri West",
        starts_at: new Date(Date.now() + 86400000 * 8).toISOString(),
        hours_credit: 5,
        max_volunteers: 15,
        image_url: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&fit=crop",
        latitude: 19.1363,
        longitude: 72.8277,
        organizations: { name: "Paws & Hearts", logo_url: null }
      }
    ];

    setEvents(DUMMY_EVENTS);
    setLoading(false);
  }, []);

  const filtered = useMemo(() => {
    return events.filter(e => {
      if (category !== "all" && e.category !== category) return false;
      if (search && !`${e.title} ${e.description} ${e.location_name}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [events, search, category]);

  return (
    <div className="min-h-screen bg-stone">
      <Navbar />
      <main className="pt-28 pb-20">
        <div className="container">
          <div className="space-y-3 mb-8">
            <span className="eyebrow">Explore</span>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-navy">Find your next cause.</h1>
            <p className="text-muted-foreground">{filtered.length} {filtered.length === 1 ? "opportunity" : "opportunities"} matching your filters.</p>
          </div>

          {/* Filters */}
          <div className="glass-card p-4 mb-8 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search events, locations..." className="pl-10 bg-white/60 border-white/60" />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0">
              <button onClick={() => setCategory("all")} className={`px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-colors ${category === "all" ? "bg-navy text-stone" : "bg-white/60 text-navy hover:bg-white"}`}>All</button>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <button key={k} onClick={() => setCategory(k)} className={`px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-colors ${category === k ? "bg-navy text-stone" : "bg-white/60 text-navy hover:bg-white"}`}>{v}</button>
              ))}
            </div>
            <div className="flex gap-1 glass p-1 rounded-full">
              <button onClick={() => setView("grid")} className={`p-2 rounded-full transition-colors ${view === "grid" ? "bg-navy text-stone" : "text-navy hover:bg-white/60"}`} aria-label="Grid view">
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button onClick={() => setView("map")} className={`p-2 rounded-full transition-colors ${view === "map" ? "bg-navy text-stone" : "text-navy hover:bg-white/60"}`} aria-label="Map view">
                <MapIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-24 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-amber" /></div>
          ) : view === "map" ? (
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <MapView events={filtered} height="600px" />
              </div>
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                {filtered.length === 0 ? (
                  <div className="glass-card p-8 text-center text-muted-foreground">No events match your filters.</div>
                ) : filtered.map(e => <EventCard key={e.id} event={e} />)}
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="glass-card p-12 text-center space-y-3">
              <h3 className="text-xl font-bold text-navy">No events found</h3>
              <p className="text-muted-foreground">Try clearing your filters, or check back soon — new causes are added daily.</p>
              <Button onClick={() => { setCategory("all"); setSearch(""); }} variant="outline" className="rounded-full">Clear filters</Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map(e => <EventCard key={e.id} event={e} />)}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Explore;
