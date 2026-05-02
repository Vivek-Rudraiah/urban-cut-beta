import { NavLink, useLocation } from "react-router-dom";
import { Home, Scissors, Calendar, User } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/salons", label: "Salons", icon: Scissors },
  { to: "/booking", label: "Book", icon: Calendar },
  { to: "/profile", label: "Profile", icon: User },
];

export const BottomNav = () => {
  const { pathname } = useLocation();
  if (pathname === "/" || pathname === "/confirmation") return null;
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-md px-4 pb-4">
        <div className="glass rounded-full px-2 py-2 shadow-elegant flex items-center justify-around">
          {items.map(({ to, label, icon: Icon }) => {
            const active = pathname.startsWith(to);
            return (
              <NavLink
                key={to}
                to={to}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 px-4 py-2 rounded-full transition-all duration-300",
                  active ? "bg-gradient-gold text-primary-foreground shadow-gold" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" strokeWidth={2.2} />
                <span className="text-[10px] font-medium tracking-wide uppercase">{label}</span>
              </NavLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
