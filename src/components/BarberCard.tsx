import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import type { Barber } from "@/lib/data";

const statusMap = {
  available: { label: "Available", dot: "bg-success", ring: "ring-success/30" },
  busy: { label: "Busy", dot: "bg-warning", ring: "ring-warning/30" },
  off: { label: "Off Duty", dot: "bg-muted-foreground", ring: "ring-muted/40" },
} as const;

export const BarberCard = ({ barber, compact = false }: { barber: Barber; compact?: boolean }) => {
  const nav = useNavigate();
  const s = statusMap[barber.status];

  if (compact) {
    return (
      <button onClick={() => nav("/booking", { state: { barberId: barber.id } })} className="flex flex-col items-center gap-2 group">
        <div className={cn("relative rounded-full p-0.5 ring-2 transition", s.ring)}>
          <img src={barber.photo} alt={barber.name} loading="lazy" className="h-20 w-20 rounded-full object-cover" />
          <span className={cn("absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full border-2 border-background", s.dot)} />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium leading-tight">{barber.name.split(" ")[0]}</p>
          <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-0.5">
            <Star className="h-2.5 w-2.5 fill-primary text-primary" />{barber.rating}
          </p>
        </div>
      </button>
    );
  }

  return (
    <div className="premium-card p-5 hover-lift">
      <div className="flex gap-4">
        <div className="relative shrink-0">
          <img src={barber.photo} alt={barber.name} loading="lazy" className="h-20 w-20 rounded-2xl object-cover" />
          <span className={cn("absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-card", s.dot, barber.status === "available" && "animate-pulse-gold")} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-base leading-tight">{barber.name}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{barber.specialty}</p>
            </div>
            <div className="flex items-center gap-1 text-xs shrink-0">
              <Star className="h-3 w-3 fill-primary text-primary" />
              <span className="font-medium">{barber.rating}</span>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
            <span className="text-muted-foreground">
              {s.label}{barber.status === "busy" && barber.busyUntil && ` · ends ${barber.busyUntil}`}
            </span>
          </div>
        </div>
      </div>
      {barber.status !== "off" && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button
            size="sm"
            variant="outline"
            className="rounded-full border-border/80"
            onClick={() => nav("/booking", { state: { barberId: barber.id, mode: "next" } })}
          >
            Next slot
          </Button>
          <Button
            size="sm"
            className="rounded-full bg-gradient-gold text-primary-foreground hover:opacity-90 shadow-gold"
            onClick={() => nav("/booking", { state: { barberId: barber.id } })}
          >
            Book now
          </Button>
        </div>
      )}
    </div>
  );
};
