import { Search, Bell, Sparkles, MapPin, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Logo } from "@/components/Logo";
import { SalonCard } from "@/components/SalonCard";
import { BarberCard } from "@/components/BarberCard";
import { SectionHeader } from "@/components/SectionHeader";
import { useSalonsData, useBarbersData } from "@/lib/data-adapter";
import { useAuth } from "@/hooks/use-auth";
import { useRealtimeInstantSlots } from "@/hooks/use-realtime-bookings";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const nav = useNavigate();
  const { user } = useAuth();
  const { salons, isLoading: salonsLoading } = useSalonsData();
  const { barbers, isLoading: barbersLoading } = useBarbersData();
  const { slots, loading: slotsLoading } = useRealtimeInstantSlots();
  return (
    <AppShell>
      {/* Top */}
      <div className="px-5 pt-6 pb-2 flex items-center justify-between animate-fade-in">
        <div>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <MapPin className="h-3 w-3 text-primary" /> SoHo, NYC
          </p>
          <h1 className="font-display text-2xl mt-0.5">Good evening, <span className="gold-text">{user?.full_name?.split(' ')[0] || 'Guest'}</span></h1>
        </div>
        <button className="h-10 w-10 rounded-full glass flex items-center justify-center">
          <Bell className="h-4 w-4" />
        </button>
      </div>

      {/* Search */}
      <div className="px-5 mt-4 animate-fade-in" style={{ animationDelay: "0.05s" }}>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search salons, barbers..."
            className="w-full h-12 pl-11 pr-4 rounded-full bg-card border border-border/60 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
          />
        </div>
      </div>

      {/* Banner */}
      <div className="px-5 mt-6 animate-fade-in-up">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-gold p-6 shadow-gold">
          <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <Sparkles className="h-5 w-5 text-primary-foreground/80 mb-3" />
          <h3 className="font-display text-2xl text-primary-foreground leading-tight">Skip waiting.<br />Book your cut.</h3>
          <p className="text-xs text-primary-foreground/80 mt-2">Instant slots within 1 km</p>
          <button onClick={() => nav("/salons")} className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-primary-foreground bg-background/20 backdrop-blur px-4 py-2 rounded-full hover:bg-background/30 transition">
            Explore <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Instant slots */}
      <section className="mt-8 px-5 animate-fade-in-up">
        <SectionHeader title="Instant slots" action="See all" />
        <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-5 px-5 pb-2">
          {slotsLoading ? (
            <div className="flex gap-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="shrink-0 w-56 premium-card p-4 animate-pulse">
                  <div className="h-4 bg-muted rounded w-24 mb-2"></div>
                  <div className="h-6 bg-muted rounded w-32 mb-1"></div>
                  <div className="h-3 bg-muted rounded w-28"></div>
                </div>
              ))}
            </div>
          ) : slots.length > 0 ? (
            slots.map(slot => (
              <button key={slot.id} onClick={() => nav("/booking")} className="shrink-0 w-56 premium-card p-4 text-left hover-lift">
                <div className="flex items-center gap-1.5 text-xs text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                  <span className="font-medium">Available {slot.time}</span>
                </div>
                <p className="font-display text-base mt-2">{slot.salon}</p>
                <p className="text-xs text-muted-foreground">with {slot.barber}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">From</span>
                  <span className="font-semibold gold-text">${slot.price}</span>
                </div>
              </button>
            ))
          ) : (
            <div className="w-full text-center py-8">
              <Sparkles className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No instant slots available</p>
              <p className="text-xs text-muted-foreground mt-1">Check back later for availability</p>
            </div>
          )}
        </div>
      </section>

      {/* Nearby salons */}
      <section className="mt-8 px-5 animate-fade-in-up">
        <SectionHeader title="Nearby salons" action="View all" />
        <div className="space-y-4">
          {salonsLoading ? (
            <div className="space-y-4">
              {[1, 2].map(i => (
                <div key={i} className="premium-card p-4 animate-pulse">
                  <div className="h-4 bg-muted rounded w-32 mb-2"></div>
                  <div className="h-3 bg-muted rounded w-24"></div>
                </div>
              ))}
            </div>
          ) : salons.length > 0 ? (
            salons.slice(0, 2).map(s => <SalonCard key={s.id} salon={s} />)
          ) : (
            <div className="premium-card p-8 text-center">
              <MapPin className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No salons found nearby</p>
              <p className="text-xs text-muted-foreground mt-1">Check back later as new salons join</p>
            </div>
          )}
        </div>
      </section>

      {/* Popular barbers */}
      <section className="mt-8 px-5 pb-4 animate-fade-in-up">
        <SectionHeader title="Popular barbers" action="See all" />
        <div className="flex gap-5 overflow-x-auto no-scrollbar -mx-5 px-5 pb-2">
          {barbersLoading ? (
            <div className="flex gap-5">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="shrink-0 w-20 premium-card p-3 animate-pulse">
                  <div className="h-12 w-12 bg-muted rounded-full mx-auto mb-2"></div>
                  <div className="h-3 bg-muted rounded w-16 mx-auto"></div>
                </div>
              ))}
            </div>
          ) : barbers.length > 0 ? (
            barbers.map(b => <BarberCard key={b.id} barber={b} compact />)
          ) : (
            <div className="w-full text-center py-8">
              <Sparkles className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No barbers available</p>
              <p className="text-xs text-muted-foreground mt-1">Popular barbers will appear here</p>
            </div>
          )}
        </div>
      </section>

      <div className="px-5 mt-2 mb-4 flex justify-center opacity-60">
        <Logo size="sm" />
      </div>
    </AppShell>
  );
};

export default Home;
