export interface DashboardHeaderProps {
  greeting: string;
  userName: string;
}

export function DashboardHeader({ greeting, userName }: DashboardHeaderProps) {
  return (
    <header className="min-w-0">
      <p className="text-sm font-semibold text-ink-secondary truncate">
        {greeting}, {userName}
      </p>
      <h1 className="text-2xl sm:text-3xl font-black text-ink-primary tracking-tight leading-tight">
        Ready to review?
      </h1>
    </header>
  );
}
