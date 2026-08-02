import { Card } from '../common/Card';

interface Stat {
  label: string;
  value: number;
  accent: string;
}

export function DashboardStats({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="p-4">
          <p className="font-mono text-2xl font-medium" style={{ color: stat.accent }}>
            {stat.value}
          </p>
          <p className="mt-1 text-xs uppercase tracking-wide text-[var(--color-ink-faint)]">{stat.label}</p>
        </Card>
      ))}
    </div>
  );
}
