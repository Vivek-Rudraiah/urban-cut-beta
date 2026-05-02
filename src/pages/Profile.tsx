import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { Settings, ChevronRight, Heart, Calendar, Scissors, LogOut } from "lucide-react";
import { upcomingBookings, pastBookings, salons, barbers } from "@/lib/data";
import { useState } from "react";
import { cn } from "@/lib/utils";

const tabs = ["Upcoming", "Completed", "Favorites"] as const;

const Profile = () => {
  const [tab, setTab] = useState<typeof tabs[number]>("Upcoming");

  return (
    <AppShell>
      <PageHeader
        title="Profile"
        action={<button className="h-10 w-10 rounded-full glass flex items-center justify-center"><Settings className="h-4 w-4" /></button>}
      />

      {/* User card */}
      <div className="px-5 pt-5 animate-fade-in">
        <div className="premium-card p-6 flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-gradient-gold flex items-center justify-center text-2xl font-display text-primary-foreground shadow-gold">A</div>
          <div className="flex-1">
            <h2 className="font-display text-xl">Alex Morgan</h2>
            <p className="text-xs text-muted-foreground">alex.morgan@email.com</p>
            <div className="flex gap-3 mt-2 text-[10px] uppercase tracking-wider">
              <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary">Gold member</span>
              <span className="text-muted-foreground">12 visits</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-5 mt-6 flex gap-2 animate-fade-in">
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)} className={cn("flex-1 py-2.5 text-xs font-medium rounded-full transition", t === tab ? "bg-gradient-gold text-primary-foreground shadow-gold" : "bg-card border border-border/60 text-muted-foreground")}>
            {t}
          </button>
        ))}
      </div>

      <div className="px-5 mt-5 space-y-3 animate-fade-in-up">
        {tab === "Upcoming" && upcomingBookings.map(b => <BookingRow key={b.id} {...b} status="Confirmed" />)}
        {tab === "Upcoming" && upcomingBookings.length === 0 && <Empty text="No upcoming bookings" />}
        {tab === "Completed" && pastBookings.map(b => <BookingRow key={b.id} {...b} status="Completed" />)}
        {tab === "Favorites" && (
          <>
            <SectionMini icon={<Scissors className="h-3.5 w-3.5" />} label="Salons" />
            {salons.slice(0, 2).map(s => (
              <div key={s.id} className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/60">
                <img src={s.image} alt={s.name} className="h-12 w-12 rounded-xl object-cover" />
                <div className="flex-1">
                  <p className="text-sm font-medium">{s.name}</p>
                  <p className="text-[11px] text-muted-foreground">{s.address}</p>
                </div>
                <Heart className="h-4 w-4 fill-primary text-primary" />
              </div>
            ))}
            <SectionMini icon={<Heart className="h-3.5 w-3.5" />} label="Barber" />
            {barbers.slice(0, 1).map(b => (
              <div key={b.id} className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/60">
                <img src={b.photo} alt={b.name} className="h-12 w-12 rounded-full object-cover" />
                <div className="flex-1">
                  <p className="text-sm font-medium">{b.name}</p>
                  <p className="text-[11px] text-muted-foreground">{b.specialty}</p>
                </div>
                <Heart className="h-4 w-4 fill-primary text-primary" />
              </div>
            ))}
          </>
        )}
      </div>

      {/* Settings list */}
      <div className="px-5 mt-8 space-y-1">
        {["Notifications", "Payment methods", "Help center", "Privacy"].map(s => (
          <button key={s} className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-card transition">
            <span className="text-sm">{s}</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </button>
        ))}
        <button className="w-full flex items-center gap-2 p-4 rounded-2xl text-destructive hover:bg-destructive/10 transition">
          <LogOut className="h-4 w-4" />
          <span className="text-sm font-medium">Sign out</span>
        </button>
      </div>
    </AppShell>
  );
};

const BookingRow = ({ salon, barber, service, date, time, status }: { salon: string; barber: string; service: string; date: string; time: string; status: string }) => (
  <div className="premium-card p-4 flex items-center gap-4">
    <div className="h-12 w-12 rounded-2xl bg-gradient-gold flex items-center justify-center shrink-0">
      <Calendar className="h-5 w-5 text-primary-foreground" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-semibold truncate">{service}</p>
      <p className="text-xs text-muted-foreground truncate">{salon} · {barber}</p>
      <p className="text-xs text-primary mt-0.5">{date} · {time}</p>
    </div>
    <span className={cn("text-[10px] uppercase tracking-wider px-2 py-1 rounded-full", status === "Confirmed" ? "bg-success/15 text-success" : "bg-muted text-muted-foreground")}>{status}</span>
  </div>
);

const SectionMini = ({ icon, label }: { icon: React.ReactNode; label: string }) => (
  <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground pt-2 pb-1">{icon}{label}</div>
);

const Empty = ({ text }: { text: string }) => (
  <div className="text-center py-12 text-sm text-muted-foreground">{text}</div>
);

export default Profile;
