import { Link, useLocation } from "wouter";
import { Activity, TerminalSquare, ShieldAlert } from "lucide-react";
import { useHealthCheck } from "@workspace/api-client-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: health } = useHealthCheck({ query: { refetchInterval: 10000 } });

  const navItems = [
    { href: "/", label: "Dashboard", icon: Activity },
    { href: "/commands", label: "Commands", icon: TerminalSquare },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground selection:bg-primary/30">
      <aside className="w-64 border-r border-border bg-card flex flex-col z-20 shadow-[4px_0_24px_rgba(0,0,0,0.5)]">
        <div className="h-16 flex items-center px-6 border-b border-border bg-background/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary/10 flex items-center justify-center rounded border border-primary/30 shadow-[0_0_10px_rgba(0,240,255,0.15)]">
              <ShieldAlert className="w-5 h-5 text-primary" />
            </div>
            <span className="font-bold text-lg tracking-wider text-primary drop-shadow-[0_0_8px_rgba(0,240,255,0.3)]">GD BOT</span>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200 ${isActive ? 'bg-primary/10 text-primary border border-primary/20 shadow-[inset_0_0_10px_rgba(0,240,255,0.05)]' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}>
                <item.icon className={`w-5 h-5 ${isActive ? 'text-primary drop-shadow-[0_0_5px_rgba(0,240,255,0.5)]' : ''}`} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border bg-background/30">
          <div className="flex items-center gap-2 px-2">
            <div className={`w-2 h-2 rounded-full ${health?.status === 'ok' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)] animate-pulse'}`} />
            <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">
              {health?.status === 'ok' ? 'System Online' : 'System Offline'}
            </span>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden relative">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
        <div className="flex-1 overflow-auto p-8 relative z-10">
          {children}
        </div>
      </main>
    </div>
  );
}
