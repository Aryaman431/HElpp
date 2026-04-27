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
import { useNavigate } from "@/lib/router";
import { Loader2, Building2 } from "lucide-react";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(800).optional().or(z.literal("")),
  city: z.string().trim().max(100).optional().or(z.literal("")),
  website: z.string().trim().url("Must be a valid URL").max(255).optional().or(z.literal("")),
});

const OrgNew = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", city: "", website: "" });

  useEffect(() => {
    document.title = "Create Organization — Impacto";
    if (!user) return;
    supabase.from("organizations").select("id").eq("owner_id", user.id).maybeSingle().then(({ data }) => {
      if (data) navigate("/org", { replace: true });
    });
  }, [user, navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    setSaving(true);
    const { error } = await supabase.from("organizations").insert({
      owner_id: user!.id,
      name: parsed.data.name,
      description: parsed.data.description || null,
      city: parsed.data.city || null,
      website: parsed.data.website || null,
    });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Organization created!");
    navigate("/org");
  };

  return (
    <div className="min-h-screen bg-stone">
      <Navbar />
      <main className="pt-28 pb-20">
        <div className="container max-w-2xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-amber flex items-center justify-center"><Building2 className="w-6 h-6 text-white" /></div>
            <div>
              <span className="eyebrow">For organizations</span>
              <h1 className="text-3xl font-bold text-navy">Create your organization</h1>
            </div>
          </div>
          <p className="text-muted-foreground">Once created, you can post volunteering events and manage signups.</p>

          <form onSubmit={onSubmit} className="glass-card p-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Organization name *</Label>
              <Input id="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} maxLength={120} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} maxLength={100} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="website">Website</Label>
              <Input id="website" type="url" value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} placeholder="https://..." maxLength={255} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} maxLength={800} rows={4} placeholder="What does your organization do?" />
            </div>
            <Button type="submit" disabled={saving} className="bg-navy text-stone hover:bg-navy-soft rounded-full">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create organization"}
            </Button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default OrgNew;
