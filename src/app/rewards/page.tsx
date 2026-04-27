"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Lock, Gift, CheckCircle2, Sparkles, Copy } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

interface Reward {
  id: string;
  brand_name: string;
  title: string;
  description: string;
  discount_percent: number;
  code: string;
  min_rank_level: number;
  min_hours: number;
  partner_color: string | null;
}

const Rewards = () => {
  const { user } = useAuth();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [profile, setProfile] = useState<{ total_hours: number; rank_level: number } | null>(null);
  const [redemptions, setRedemptions] = useState<Set<string>>(new Set());

  useEffect(() => { document.title = "Brand Rewards — Impacto"; }, []);

  const load = async () => {
    const dummyRewards = [
      {
          id: 'rew-1',
          title: '20% off all orders',
          brand_name: 'Zomato',
          description: 'Get 20% off on all food deliveries. Valid for 30 days.',
          discount_percent: 20,
          code: 'IMPACTO20Z',
          min_hours: 5,
          min_rank_level: 1,
          partner_color: '#ef4444' // red-500
      },
      {
          id: 'rew-2',
          title: 'Flat ₹500 off Flights',
          brand_name: 'MakeMyTrip',
          description: 'Save on your next flight booking for volunteering.',
          discount_percent: 10,
          code: 'IMPACTOFLIGHT',
          min_hours: 20,
          min_rank_level: 3,
          partner_color: '#3b82f6' // blue-500
      },
      {
          id: 'rew-3',
          title: 'Buy 1 Get 1 Free Beverage',
          brand_name: 'Starbucks',
          description: 'Enjoy a free beverage when you buy one of equal or greater value.',
          discount_percent: 50,
          code: 'SBUXIMPACT',
          min_hours: 10,
          min_rank_level: 2,
          partner_color: '#059669' // emerald-600
      }
    ];

    setRewards(dummyRewards);
    if (user) {
      setProfile({ total_hours: 8, rank_level: 2 });
      setRedemptions(new Set(['rew-1']));
    }
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [user]);

  const handleRedeem = async (rwd: Reward) => {
    if (!user) { toast.error("Sign in to redeem rewards"); return; }
    const { error } = await supabase.from("reward_redemptions").insert({ reward_id: rwd.id, user_id: user.id });
    if (error) { toast.error(error.message); return; }
    navigator.clipboard.writeText(rwd.code).catch(() => {});
    toast.success(`Code copied: ${rwd.code}`);
    load();
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code).then(() => toast.success(`Copied ${code}`)).catch(() => toast.error("Copy failed"));
  };

  return (
    <div className="min-h-screen bg-stone">
      <Navbar />
      <main className="pt-28 pb-20">
        <div className="container max-w-6xl">
          <div className="text-center space-y-3 mb-12">
            <span className="eyebrow">Brand rewards</span>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-navy">Your impact pays back.</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Real coupons from brands you love. Earn them by clocking volunteer hours.
            </p>
          </div>

          {!user ? (
            <div className="glass-card p-6 mb-10 text-center">
              <p className="text-muted-foreground">
                <Link href="/auth?mode=signup" className="text-amber font-semibold hover:underline">Sign up</Link> to start unlocking rewards.
              </p>
            </div>
          ) : profile && (
            <div className="glass-card p-6 mb-10 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Sparkles className="w-6 h-6 text-amber" />
                <div>
                  <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Your impact</p>
                  <p className="text-2xl font-bold text-navy font-mono">{profile.total_hours} hrs · Rank {profile.rank_level}</p>
                </div>
              </div>
              <Button asChild variant="outline" className="rounded-full">
                <Link href="/explore">Earn more hours</Link>
              </Button>
            </div>
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rewards.map(rwd => {
              const unlocked = profile ? profile.total_hours >= rwd.min_hours && profile.rank_level >= rwd.min_rank_level : false;
              const redeemed = redemptions.has(rwd.id);
              return (
                <div key={rwd.id} className="glass-card overflow-hidden lift relative group">
                  <div className="h-32 relative" style={{ background: `linear-gradient(135deg, ${rwd.partner_color}, ${rwd.partner_color}cc)` }}>
                    <div className="absolute inset-0 bg-black/10" />
                    <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between">
                      <span className="text-2xl font-bold text-white tracking-tight">{rwd.brand_name}</span>
                      <span className="text-3xl font-bold text-white font-mono">{rwd.discount_percent === 100 ? "FREE" : `${rwd.discount_percent}%`}</span>
                    </div>
                    {!unlocked && (
                      <div className="absolute inset-0 backdrop-blur-md bg-navy/40 flex items-center justify-center">
                        <Lock className="w-8 h-8 text-white" />
                      </div>
                    )}
                  </div>
                  <div className="p-5 space-y-3">
                    <div>
                      <h3 className="font-bold text-lg text-navy">{rwd.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{rwd.description}</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-muted-foreground">
                      <Gift className="w-3.5 h-3.5" />
                      Unlocks at {rwd.min_hours} hrs
                    </div>
                    {redeemed ? (
                      <button onClick={() => copyCode(rwd.code)} className="w-full glass-card p-3 flex items-center justify-between hover:shadow-amber transition-shadow">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span className="font-mono font-semibold text-navy">{rwd.code}</span>
                        </div>
                        <Copy className="w-4 h-4 text-muted-foreground" />
                      </button>
                    ) : unlocked ? (
                      <Button onClick={() => handleRedeem(rwd)} className="w-full rounded-full bg-navy text-stone hover:bg-navy-soft">
                        Redeem reward
                      </Button>
                    ) : (
                      <Button disabled variant="outline" className="w-full rounded-full">
                        {profile ? `${Math.max(0, rwd.min_hours - profile.total_hours)} more hrs` : "Sign in to unlock"}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Rewards;
