import { Star, MapPin, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import type { Salon } from "@/lib/data";

export const SalonCard = ({ salon }: { salon: Salon }) => (
  <Link to={`/salons/${salon.id}`} className="block premium-card overflow-hidden hover-lift group">
    <div className="relative aspect-[16/10] overflow-hidden">
      <img src={salon.image} alt={salon.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
      {salon.openNow && (
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-medium uppercase tracking-wider bg-success/90 text-primary-foreground">
          Open now
        </span>
      )}
      <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full glass text-xs">
        <Star className="h-3 w-3 fill-primary text-primary" />
        <span className="font-medium">{salon.rating}</span>
      </div>
    </div>
    <div className="p-5">
      <h3 className="font-display text-lg font-semibold">{salon.name}</h3>
      <p className="text-xs text-muted-foreground mt-0.5">{salon.address}</p>
      <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-primary/70" />{salon.distance}</span>
        <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-primary/70" />{salon.waitTime} wait</span>
      </div>
    </div>
  </Link>
);
