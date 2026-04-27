"use client";

import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { RANKS } from "@/lib/ranks";
import { useEffect } from "react";

const Ranks = () => {
  useEffect(() => { document.title = "The Rank System — Impacto"; }, []);
  return (
    <div className="min-h-screen bg-stone">
      <Navbar />
      <main className="pt-28 pb-20">
        <div className="container max-w-5xl">
          <div className="text-center space-y-3 mb-16">
            <span className="eyebrow">Reputation system</span>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-navy">The Rank Ladder</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Every verified hour moves you up. Higher ranks unlock better rewards, exclusive events,
              and visible recognition in your community.
            </p>
          </div>

          <div className="space-y-4">
            {RANKS.map((r, i) => (
              <div key={r.level} className="glass-card p-6 md:p-8 lift">
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${r.color} flex items-center justify-center shadow-lg flex-shrink-0`}
                       style={{ boxShadow: `0 12px 30px -8px ${r.glow}` }}>
                    <r.icon className="w-10 h-10 text-white" strokeWidth={2} />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs uppercase tracking-widest text-amber">Level {r.level}</span>
                      <h2 className="text-3xl font-bold text-navy">{r.name}</h2>
                    </div>
                    <p className="text-muted-foreground">{r.description}</p>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-2xl font-bold text-navy">
                      {r.minHours}{r.maxHours ? `–${r.maxHours}` : "+"}
                    </div>
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">Hours</div>
                  </div>
                </div>
                {i < RANKS.length - 1 && (
                  <div className="mt-6 h-1 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-amber" style={{ width: "100%" }} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Ranks;
