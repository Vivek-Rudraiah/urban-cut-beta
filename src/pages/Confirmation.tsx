import { useLocation, useNavigate } from "react-router-dom";
import { Check, MapPin, CalendarClock, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";

const Confirmation = () => {
  const nav = useNavigate();
  const { state } = useLocation() as { state?: { salon?: string; barber?: string; service?: string; time?: string } };
  const bookingId = "URB-" + Math.random().toString(36).slice(2, 8).toUpperCase();

  return (
    <div className="min-h-screen bg-gradient-dark flex flex-col">
      <div className="mx-auto max-w-md w-full flex-1 flex flex-col px-6 py-10">
        {/* Success animation */}
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-primary/30 blur-2xl animate-pulse" />
            <div className="relative h-28 w-28 rounded-full bg-gradient-gold flex items-center justify-center shadow-gold animate-check-pop">
              <Check className="h-14 w-14 text-primary-foreground" strokeWidth={3} />
            </div>
          </div>
          <h1 className="font-display text-3xl mt-8 animate-fade-in-up">Booking confirmed</h1>
          <p className="text-sm text-muted-foreground mt-2 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
            Your chair is reserved. We sent a confirmation to your email.
          </p>

          {/* Card */}
          <div className="premium-card w-full p-6 mt-8 text-left animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            <div className="flex items-center justify-between pb-4 border-b border-border/60">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Booking ID</p>
                <p className="font-mono text-sm mt-1 font-semibold">{bookingId}</p>
              </div>
              <Logo size="sm" />
            </div>
            <Row label="Salon" value={state?.salon || "Noir Atelier"} />
            <Row label="Barber" value={state?.barber || "Marcus Vale"} />
            <Row label="Service" value={state?.service || "Signature Cut"} />
            <Row label="When" value={`Tomorrow · ${state?.time || "3:30"} PM`} />
          </div>
        </div>

        <div className="space-y-3 animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="rounded-full h-12 border-border/80">
              <MapPin className="h-4 w-4 mr-1.5" /> Map
            </Button>
            <Button variant="outline" className="rounded-full h-12 border-border/80">
              <CalendarClock className="h-4 w-4 mr-1.5" /> Reschedule
            </Button>
          </div>
          <Button onClick={() => nav("/home")} className="w-full h-14 rounded-full bg-gradient-gold text-primary-foreground font-semibold shadow-gold hover:opacity-90">
            <Home className="h-4 w-4 mr-2" /> Back to home
          </Button>
        </div>
      </div>
    </div>
  );
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between py-3 border-b border-border/40 last:border-0">
    <span className="text-xs text-muted-foreground">{label}</span>
    <span className="text-sm font-medium">{value}</span>
  </div>
);

export default Confirmation;
