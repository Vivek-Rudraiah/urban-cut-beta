export const SectionHeader = ({ title, action }: { title: string; action?: string }) => (
  <div className="flex items-end justify-between mb-3 px-1">
    <h2 className="font-display text-lg font-semibold tracking-tight">{title}</h2>
    {action && <button className="text-xs text-primary hover:text-primary-glow transition">{action}</button>}
  </div>
);
