import { useGetBotStatus, useGetCommands } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Activity, Server, Clock, Terminal, Zap, UserPlus, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const INVITE_URL =
  "https://discord.com/oauth2/authorize?client_id=1513520842980593825&permissions=19456&scope=bot%20applications.commands";

function formatUptime(seconds: number) {
  const d = Math.floor(seconds / (3600*24));
  const h = Math.floor(seconds % (3600*24) / 3600);
  const m = Math.floor(seconds % 3600 / 60);
  const s = Math.floor(seconds % 60);
  
  const parts = [];
  if (d > 0) parts.push(`${d}d`);
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  if (s > 0 && parts.length === 0) parts.push(`${s}s`);
  return parts.join(' ') || '0s';
}

export default function Home() {
  const { data: status, isLoading: statusLoading } = useGetBotStatus({
    query: { refetchInterval: 10000 }
  });
  
  const { data: commands, isLoading: commandsLoading } = useGetCommands();

  const enabledCommands = commands?.filter(c => c.enabled).length || 0;
  const totalCommands = commands?.length || 0;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mission Control</h1>
          <p className="text-muted-foreground mt-1">Real-time telemetry for GD BOT</p>
        </div>
        <Button
          asChild
          variant="outline"
          className="border-primary/40 text-primary hover:bg-primary/10 hover:border-primary gap-2"
          data-testid="button-reinvite"
        >
          <a href={INVITE_URL} target="_blank" rel="noopener noreferrer">
            <UserPlus className="w-4 h-4" />
            Re-invite Bot
          </a>
        </Button>
      </div>

      {status && !status.online && !statusLoading && (
        <div className="flex items-center gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Bot is offline or was kicked from a server. Use the <strong>Re-invite Bot</strong> button to add it back, then whitelist it in Silent-Protect.</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-primary/20 bg-card/50 backdrop-blur-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Activity className="w-16 h-16 text-primary" />
          </div>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</CardTitle>
          </CardHeader>
          <CardContent>
            {statusLoading ? <Skeleton className="h-8 w-24 bg-muted/50" /> : (
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${status?.online ? 'bg-primary shadow-[0_0_10px_rgba(0,240,255,0.6)] animate-pulse' : 'bg-destructive'}`} />
                <span className={`text-2xl font-bold tracking-tight ${status?.online ? 'text-primary drop-shadow-[0_0_8px_rgba(0,240,255,0.3)]' : 'text-destructive'}`}>
                  {status?.online ? 'ONLINE' : 'OFFLINE'}
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-3.5 h-3.5" /> Uptime
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statusLoading ? <Skeleton className="h-8 w-24 bg-muted/50" /> : (
              <div className="text-2xl font-mono font-bold text-foreground">
                {status ? formatUptime(status.uptime) : '--'}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <Server className="w-3.5 h-3.5" /> Servers
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statusLoading ? <Skeleton className="h-8 w-24 bg-muted/50" /> : (
              <div className="text-2xl font-bold font-mono text-foreground">
                {status?.guildCount.toLocaleString() || 0}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5" /> Commands
            </CardTitle>
          </CardHeader>
          <CardContent>
            {commandsLoading ? <Skeleton className="h-8 w-24 bg-muted/50" /> : (
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono text-primary drop-shadow-[0_0_5px_rgba(0,240,255,0.3)]">{enabledCommands}</span>
                <span className="text-sm font-medium text-muted-foreground">/ {totalCommands} active</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-border bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Zap className="w-5 h-5 text-accent" /> Identity & Config
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {statusLoading ? (
              <div className="space-y-2"><Skeleton className="h-8 w-full bg-muted/50" /><Skeleton className="h-8 w-2/3 bg-muted/50" /></div>
            ) : status ? (
              <div className="space-y-1 font-mono text-sm">
                <div className="flex justify-between items-center py-3 border-b border-border/50">
                  <span className="text-muted-foreground uppercase text-xs tracking-widest">Username</span>
                  <span className="font-bold text-base">{status.username}</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-border/50">
                  <span className="text-muted-foreground uppercase text-xs tracking-widest">Discriminator</span>
                  <Badge variant="outline" className="font-mono bg-background text-muted-foreground">#{status.tag}</Badge>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="text-muted-foreground uppercase text-xs tracking-widest">Always Online</span>
                  <Badge variant={status.alwaysOnline ? "default" : "secondary"} className={status.alwaysOnline ? "bg-primary text-primary-foreground shadow-[0_0_10px_rgba(0,240,255,0.3)] border-transparent" : "border-border"}>
                    {status.alwaysOnline ? 'ENABLED' : 'DISABLED'}
                  </Badge>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
