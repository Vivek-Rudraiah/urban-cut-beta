import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Heart, Star, MapPin, Clock, Share2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { BarberCard } from "@/components/BarberCard";
import { Button } from "@/components/ui/button";
import { getSalon, barbers } from "@/lib/data";

const SalonDetail = () => {
  const { id } = useParams();
  const nav = useNavigate();
  const salon = getSalon(id || "");
  if (!salon) return <AppShell><div className="p-8 text-center">Salon not found</div></AppShell>;
  const salonBarbers = barbers.filter(b => salon.barberIds.includes(b.id));

  return (
    <AppShell>
      {/* Hero */}
      <div className="relative h-72 -mb-8">
        <img src={salon.hero} alt={salon.name} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="absolute top-0 inset-x-0 flex items-center justify-between p-5">
          <button onClick={() => nav(-1)} className="h-10 w-10 rounded-full glass flex items-center justify-center">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="flex gap-2">
            <button className="h-10 w-10 rounded-full glass flex items-center justify-center"><Share2 className="h-4 w-4" /></button>
            <button className="h-10 w-10 rounded-full glass flex items-center justify-center"><Heart className="h-4 w-4" /></button>
          </div>
        </div>
      </div>

      <div className="relative px-5 animate-fade-in-up">
        <div className="premium-card p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl">{salon.name}</h1>
              <p className="text-xs text-muted-foreground mt-1">{salon.address}</p>
            </div>
            {salon.openNow && <span className="px-3 py-1 rounded-full text-[10px] font-medium uppercase tracking-wider bg-success/20 text-success">Open</span>}
          </div>
          <div className="mt-4 grid grid-cols-3 divide-x divide-border/60">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1"><Star className="h-3.5 w-3.5 fill-primary text-primary" /><span className="font-semibold">{salon.rating}</span></div>
              <p className="text-[10px] text-muted-foreground mt-0.5">{salon.reviews} reviews</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1"><MapPin className="h-3.5 w-3.5 text-primary" /><span className="font-semibold text-sm">{salon.distance}</span></div>
              <p className="text-[10px] text-muted-foreground mt-0.5">distance</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1"><Clock className="h-3.5 w-3.5 text-primary" /><span className="font-semibold text-sm">{salon.waitTime}</span></div>
              <p className="text-[10px] text-muted-foreground mt-0.5">wait time</p>
            </div>
          </div>
          <p className="mt-5 text-sm text-muted-foreground leading-relaxed">{salon.description}</p>
        </div>

        {/* Services */}
        <section className="mt-8">
          <h2 className="font-display text-lg mb-3">Services</h2>
          <div className="space-y-2">
            {salon.services.map(s => (
              <div key={s.id} className="flex items-center justify-between p-4 rounded-2xl bg-card border border-border/60 hover:border-primary/40 transition">
                <div>
                  <p className="font-medium text-sm">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.duration}</p>
                </div>
                <span className="font-semibold gold-text">${s.price}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Barbers */}
        <section className="mt-8">
          <h2 className="font-display text-lg mb-3">Our barbers</h2>
          <div className="space-y-3">
            {salonBarbers.map(b => <BarberCard key={b.id} barber={b} />)}
          </div>
        </section>

        <Button onClick={() => nav("/booking", { state: { salonId: salon.id } })} className="w-full mt-8 h-14 rounded-full bg-gradient-gold text-primary-foreground text-base font-semibold shadow-gold hover:opacity-90">
          Book at {salon.name}
        </Button>
      </div>
    </AppShell>
  );
};

export default SalonDetail;
