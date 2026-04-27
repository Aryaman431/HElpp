"use client";

import Link from "next/link";
import { Calendar, MapPin, Users, Clock } from "lucide-react";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/ranks";
import { format } from "date-fns";

export interface EventCardData {
  id: string;
  title: string;
  description: string;
  category: string;
  location_name: string;
  starts_at: string;
  hours_credit: number;
  max_volunteers: number;
  image_url: string | null;
  organizations?: { name: string; logo_url: string | null } | null;
}

export const EventCard = ({ event }: { event: EventCardData }) => {
  return (
    <Link href={`/events/${event.id}`}
      className="group glass-card p-0 overflow-hidden lift block h-full"
    >
      <div className="aspect-[16/10] overflow-hidden bg-muted relative">
        {event.image_url ? (
          <img
            src={event.image_url}
            alt={event.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-amber/20 via-stone to-navy/10 flex items-center justify-center bg-[length:200%_200%] animate-gradient-shift">
            <span className="font-mono text-xs uppercase tracking-widest text-navy/40">No image</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-navy/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="absolute top-3 left-3 z-10">
          <span className={`text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full ${CATEGORY_COLORS[event.category] ?? CATEGORY_COLORS.other} backdrop-blur-md`}>
            {CATEGORY_LABELS[event.category] ?? event.category}
          </span>
        </div>
        <div className="absolute top-3 right-3 z-10 glass-pill px-2.5 py-1 flex items-center gap-1 text-xs font-mono">
          <Clock className="w-3 h-3 text-amber" /> +{event.hours_credit}h
        </div>
      </div>

      <div className="p-5 space-y-3 relative">
        <div>
          <h3 className="font-semibold text-lg text-navy line-clamp-1 group-hover:text-amber transition-colors duration-300">
            {event.title}
          </h3>
          {event.organizations && (
            <p className="text-xs text-muted-foreground mt-0.5">by {event.organizations.name}</p>
          )}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">{event.description}</p>
        <div className="pt-2 border-t border-border/50 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {format(new Date(event.starts_at), "MMM d, h:mma")}</div>
          <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> <span className="truncate max-w-[100px]">{event.location_name}</span></div>
        </div>
      </div>
    </Link>
  );
};
