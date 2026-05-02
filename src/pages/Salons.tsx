import { AppShell, PageHeader } from "@/components/layout/AppShell";
import { SalonCard } from "@/components/SalonCard";
import { salons } from "@/lib/data";
import { SlidersHorizontal } from "lucide-react";

const Salons = () => (
  <AppShell>
    <PageHeader
      title="Salons near you"
      action={
        <button className="h-10 w-10 rounded-full glass flex items-center justify-center">
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      }
    />
    <div className="px-5 pt-4 flex gap-2 overflow-x-auto no-scrollbar">
      {["All", "Open now", "Top rated", "< 1 km", "Instant"].map((f, i) => (
        <button key={f} className={`shrink-0 px-4 py-1.5 text-xs rounded-full border transition ${i === 0 ? "bg-gradient-gold text-primary-foreground border-transparent" : "border-border/80 text-muted-foreground hover:text-foreground"}`}>
          {f}
        </button>
      ))}
    </div>
    <div className="px-5 pt-5 space-y-4 animate-fade-in-up">
      {salons.map(s => <SalonCard key={s.id} salon={s} />)}
    </div>
  </AppShell>
);

export default Salons;
