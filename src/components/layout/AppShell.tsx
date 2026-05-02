import { ReactNode } from "react";
import { BottomNav } from "./BottomNav";

export const AppShell = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen bg-background">
    <div className="mx-auto max-w-md min-h-screen pb-28 relative">
      {children}
    </div>
    <BottomNav />
  </div>
);

export const PageHeader = ({ title, action }: { title: string; action?: ReactNode }) => (
  <header className="sticky top-0 z-30 backdrop-blur-xl bg-background/80 border-b border-border/40">
    <div className="flex items-center justify-between px-5 py-4">
      <h1 className="font-display text-xl font-semibold tracking-tight">{title}</h1>
      {action}
    </div>
  </header>
);
