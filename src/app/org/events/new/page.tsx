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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useNavigate } from "@/lib/router";
import { Loader2, MapPin } from "lucide-react";
import { CATEGORY_LABELS } from "@/lib/ranks";
import { z } from "zod";

const schema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(2000),
  location_name: z.string().trim().min(2).max(150),
  address: z.string().trim().max(300).optional().or(z.literal("")),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  starts_at: z.string().min(1),
  ends_at: z.string().min(1),
  hours_credit: z.number().min(0.5).max(24),
  max_volunteers: z.number().int().min(1).max(1000),
  image_url: z.string().trim().url().max(500).optional().or(z.literal("")),
});

const EventNew = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orgId, setOrgId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [form, setForm] = useState({
    title: "", description: "", category: "community",
    location_name: "", address: "", latitude: 28.6139, longitude: 77.209,
    starts_at: "", ends_at: "", hours_credit: 2, max_volunteers: 20, image_url: "",
  });

  useEffect(() => {
    document.title = "Post an Event — Impacto";
    if (!user) return;
    supabase.from("organizations").select("id").eq("owner_id", user.id).maybeSingle().then(({ data }) => {
      if (!data) { navigate("/org/new"); return; }
      setOrgId(data.id);
    });
  }, [user, navigate]);

  const geocode = async () => {
    if (!form.address && !form.location_name) { toast.error("Enter an address first"); return; }
    setGeocoding(true);
    try {
      const q = encodeURIComponent(form.address || form.location_name);
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&q=${q}`);
      const json = await res.json();
      if (json[0]) {
        setForm(f => ({ ...f, latitude: parseFloat(json[0].lat), longitude: parseFloat(json[0].lon) }));
        toast.success("Location pinned!");
      } else {
        toast.error("Address not found");
      }
    } catch { toast.error("Geocoding failed"); }
    finally { setGeocoding(false); }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({
      ...form,
      hours_credit: Number(form.hours_credit),
      max_volunteers: Number(form.max_volunteers),
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
    });
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    if (new Date(parsed.data.ends_at) <= new Date(parsed.data.starts_at)) { toast.error("End time must be after start time"); return; }
    setSaving(true);
    const { data, error } = await supabase.from("events").insert({
      organization_id: orgId!,
      title: parsed.data.title,
      description: parsed.data.description,
      category: form.category as any,
      location_name: parsed.data.location_name,
      address: parsed.data.address || null,
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      starts_at: parsed.data.starts_at,
      ends_at: parsed.data.ends_at,
      hours_credit: parsed.data.hours_credit,
      max_volunteers: parsed.data.max_volunteers,
      image_url: parsed.data.image_url || null,
    }).select().single();
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Event posted!");
    navigate(`/events/${data.id}`);
  };

  return (
    <div className="min-h-screen bg-stone">
      <Navbar />
      <main className="pt-28 pb-20">
        <div className="container max-w-3xl space-y-6">
          <div>
            <span className="eyebrow">New event</span>
            <h1 className="text-3xl font-bold text-navy">Post a volunteering opportunity</h1>
          </div>

          <form onSubmit={onSubmit} className="glass-card p-6 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="title">Title *</Label>
              <Input id="title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} maxLength={150} required />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="image_url">Image URL (optional)</Label>
                <Input id="image_url" type="url" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Description *</Label>
              <Textarea id="description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} maxLength={2000} rows={5} required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="location_name">Location name *</Label>
              <Input id="location_name" value={form.location_name} onChange={e => setForm({ ...form, location_name: e.target.value })} placeholder="Cubbon Park" maxLength={150} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="address">Full address</Label>
              <div className="flex gap-2">
                <Input id="address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="MG Road, Bengaluru, India" maxLength={300} />
                <Button type="button" onClick={geocode} disabled={geocoding} variant="outline" className="rounded-full whitespace-nowrap">
                  {geocoding ? <Loader2 className="w-4 h-4 animate-spin" /> : <><MapPin className="w-4 h-4 mr-1" /> Pin</>}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground font-mono">Lat: {form.latitude.toFixed(4)}, Lng: {form.longitude.toFixed(4)}</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="starts_at">Start *</Label>
                <Input id="starts_at" type="datetime-local" value={form.starts_at} onChange={e => setForm({ ...form, starts_at: e.target.value })} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ends_at">End *</Label>
                <Input id="ends_at" type="datetime-local" value={form.ends_at} onChange={e => setForm({ ...form, ends_at: e.target.value })} required />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="hours_credit">Hours credit</Label>
                <Input id="hours_credit" type="number" min={0.5} max={24} step={0.5} value={form.hours_credit} onChange={e => setForm({ ...form, hours_credit: Number(e.target.value) })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="max_volunteers">Max volunteers</Label>
                <Input id="max_volunteers" type="number" min={1} max={1000} value={form.max_volunteers} onChange={e => setForm({ ...form, max_volunteers: Number(e.target.value) })} />
              </div>
            </div>

            <Button type="submit" disabled={saving} className="bg-navy text-stone hover:bg-navy-soft rounded-full w-full h-12">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Publish event"}
            </Button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default EventNew;
