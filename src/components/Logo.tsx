import { cn } from "@/lib/utils";

export const Logo = ({ className, size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) => {
  const sizes = { sm: "text-lg", md: "text-2xl", lg: "text-5xl" };
  return (
    <div className={cn("inline-flex flex-col items-center", className)}>
      <span className={cn("font-display font-bold tracking-[0.2em] uppercase", sizes[size])}>
        Urban<span className="gold-text"> Cut</span>
      </span>
      <span className="mt-1 h-px w-12 bg-gradient-gold" />
    </div>
  );
};
