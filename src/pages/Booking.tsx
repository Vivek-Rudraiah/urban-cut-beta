import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { useSalonWithDetails, useBarbersData } from "@/lib/data-adapter";
import { useBookingStore } from "@/lib/booking-store";
import { useAuth } from "@/hooks/use-auth";
import { CreditCard, Wallet, Apple, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const dates = Array.from({ length: 7 }).map((_, i) => {
  const d = new Date();
  d.setDate(d.getDate() + i);
  return { day: d.toLocaleDateString("en", { weekday: "short" }), num: d.getDate(), key: d.toISOString() };
});
const times = ["10:00", "10:30", "11:00", "11:30", "1:00", "1:30", "2:00", "3:00", "3:30", "4:00", "5:00", "6:00"];
const payments = [
  { id: "card", label: "Card", icon: CreditCard },
  { id: "apple", label: "Apple Pay", icon: Apple },
  { id: "cash", label: "Pay at salon", icon: Wallet },
];

const Booking = () => {
  const nav = useNavigate();
  const { user } = useAuth();
  const { state } = useLocation() as { state?: { salonId?: string; barberId?: string } };
  const { salon, isLoading: salonLoading } = useSalonWithDetails(state?.salonId || '');
  const { barbers } = useBarbersData(state?.salonId);
  const { createBooking, isCreating } = useBookingStore();
  
  const [serviceId, setServiceId] = useState(salon?.services[0]?.id || '');
  const [barberId, setBarberId] = useState(state?.barberId || barbers[0]?.id || '');
  const [dateKey, setDateKey] = useState(dates[1].key);
  const [time, setTime] = useState("3:30");
  const [pay, setPay] = useState("card");
  const [notes, setNotes] = useState("");

  const service = salon?.services.find(s => s.id === serviceId);
  const salonBarbers = barbers.filter(b => salon?.barberIds.includes(b.id));

  const handleBooking = async () => {
    if (!user) {
      toast.error("Please sign in to make a booking");
      nav("/profile");
      return;
    }

    if (!salon || !service || !barberId) {
      toast.error("Please select all required fields");
      return;
    }

    const booking = await createBooking({
      salon_id: salon.id,
      barber_id: barberId,
      service_id: serviceId,
      date: dates.find(d => d.key === dateKey)?.day + " " + dates.find(d => d.key === dateKey)?.num,
      time: time + " PM",
      payment_method: pay as 'card' | 'apple' | 'cash',
      notes: notes || undefined,
      total_price: service.price + 2
    });

    if (booking) {
      nav("/confirmation", { 
        state: { 
          salon: salon.name, 
          barber: barbers.find(b => b.id === barberId)?.name, 
          service: service.name, 
          time: time + " PM" 
        } 
      });
    }
  };

  if (salonLoading) {
    return (
      <AppShell>
        <PageHeader title="New booking" />
        <div className="px-5 pt-5">
          <div className="text-sm text-muted-foreground">Loading salon information...</div>
        </div>
      </AppShell>
    );
  }

  if (!salon) {
    return (
      <AppShell>
        <PageHeader title="New booking" />
        <div className="px-5 pt-5">
          <div className="text-sm text-muted-foreground">Salon not found</div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeader title="New booking" />
      <div className="px-5 pt-5 space-y-7 animate-fade-in-up">
        {/* Salon */}
        <div>
          <Label>Salon</Label>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 mt-2">
            <button className={chip(true)}>{salon.name}</button>
          </div>
        </div>

        {/* Service */}
        <div>
          <Label>Choose service</Label>
          <div className="mt-2 space-y-2">
            {salon.services.map(s => (
              <button key={s.id} onClick={() => setServiceId(s.id)} className={cn("w-full flex items-center justify-between p-4 rounded-2xl border transition text-left", s.id === serviceId ? "border-primary bg-primary/5" : "border-border/60 bg-card hover:border-border")}>
                <div>
                  <p className="font-medium text-sm">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.duration}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">${s.price}</span>
                  {s.id === serviceId && <Check className="h-4 w-4 text-primary" />}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Barber */}
        <div>
          <Label>Choose barber</Label>
          <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-5 px-5 mt-2">
            {salonBarbers.map(b => (
              <button key={b.id} onClick={() => setBarberId(b.id)} className={cn("shrink-0 flex flex-col items-center gap-2 p-2 rounded-2xl transition", b.id === barberId && "bg-primary/10 ring-1 ring-primary")}>
                <img src={b.photo} alt={b.name} className="h-16 w-16 rounded-full object-cover" />
                <span className="text-xs font-medium">{b.name.split(" ")[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Date */}
        <div>
          <Label>Date</Label>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 mt-2">
            {dates.map(d => (
              <button key={d.key} onClick={() => setDateKey(d.key)} className={cn("shrink-0 w-14 py-3 rounded-2xl text-center transition border", d.key === dateKey ? "bg-gradient-gold text-primary-foreground border-transparent shadow-gold" : "bg-card border-border/60 text-muted-foreground hover:text-foreground")}>
                <p className="text-[10px] uppercase tracking-wider">{d.day}</p>
                <p className="text-lg font-display mt-0.5">{d.num}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Time */}
        <div>
          <Label>Time</Label>
          <div className="grid grid-cols-4 gap-2 mt-2">
            {times.map(t => (
              <button key={t} onClick={() => setTime(t)} className={cn("py-3 rounded-xl text-sm transition border", t === time ? "bg-gradient-gold text-primary-foreground border-transparent" : "bg-card border-border/60 text-muted-foreground hover:text-foreground")}>{t}</button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div>
          <Label>Notes (optional)</Label>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Any preferences for your stylist?" className="mt-2 w-full p-4 rounded-2xl bg-card border border-border/60 text-sm placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40" />
        </div>

        {/* Payment */}
        <div>
          <Label>Payment</Label>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {payments.map(p => (
              <button key={p.id} onClick={() => setPay(p.id)} className={cn("flex flex-col items-center gap-2 py-4 rounded-2xl border transition", p.id === pay ? "border-primary bg-primary/5" : "border-border/60 bg-card hover:border-border")}>
                <p.icon className="h-5 w-5" />
                <span className="text-[11px] font-medium">{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Summary */}
        {service && (
          <div className="premium-card p-5">
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Service</span><span>${service.price}</span></div>
            <div className="flex justify-between text-sm mt-1.5"><span className="text-muted-foreground">Service fee</span><span>$2</span></div>
            <div className="h-px bg-border/60 my-3" />
            <div className="flex justify-between"><span className="font-medium">Total</span><span className="font-display text-xl gold-text">${service.price + 2}</span></div>
          </div>
        )}

        <Button 
          onClick={handleBooking} 
          disabled={isCreating || !service}
          className="w-full h-14 rounded-full bg-gradient-gold text-primary-foreground text-base font-semibold shadow-gold hover:opacity-90"
        >
          {isCreating ? 'Creating booking...' : `Confirm booking · ${service ? `$${service.price + 2}` : '$0'}`}
        </Button>
      </div>
    </AppShell>
  );
};

const Label = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{children}</p>
);
const chip = (active: boolean) =>
  cn("shrink-0 px-4 py-2 text-xs rounded-full border transition", active ? "bg-gradient-gold text-primary-foreground border-transparent" : "bg-card border-border/60 text-muted-foreground");

export default Booking;
