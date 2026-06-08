import { useState } from "react";
import { useGetCommands, useUpdateCommand, getGetCommandsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Terminal, Save, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { CommandConfig } from "@workspace/api-client-react/src/generated/api.schemas";

function CategoryBadge({ category }: { category: string }) {
  let colorClass = "bg-gray-500/20 text-gray-400 border-gray-500/30";
  
  if (category === "info") colorClass = "bg-blue-500/10 text-blue-400 border-blue-500/30 shadow-[0_0_8px_rgba(59,130,246,0.1)]";
  if (category === "download") colorClass = "bg-green-500/10 text-green-400 border-green-500/30 shadow-[0_0_8px_rgba(34,197,94,0.1)]";
  if (category === "safety") colorClass = "bg-orange-500/10 text-orange-400 border-orange-500/30 shadow-[0_0_8px_rgba(249,115,22,0.1)]";
  if (category === "admin") colorClass = "bg-purple-500/10 text-purple-400 border-purple-500/30 shadow-[0_0_8px_rgba(168,85,247,0.1)]";

  return (
    <Badge variant="outline" className={`font-mono text-[10px] uppercase tracking-widest ${colorClass}`}>
      {category}
    </Badge>
  );
}

function CommandCard({ command }: { command: CommandConfig }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const updateCommand = useUpdateCommand();
  
  const [response, setResponse] = useState(command.response);
  const [enabled, setEnabled] = useState(command.enabled);
  const isDirty = response !== command.response || enabled !== command.enabled;

  const handleSave = () => {
    updateCommand.mutate({
      name: command.name,
      data: { response, enabled }
    }, {
      onSuccess: () => {
        toast({ title: "Command updated", description: `/${command.name} configuration saved successfully.` });
        queryClient.setQueryData<CommandConfig[]>(getGetCommandsQueryKey(), (old) => 
          old?.map(c => c.name === command.name ? { ...c, response, enabled } : c) || []
        );
      },
      onError: (err) => {
        toast({ title: "Failed to update", description: err.error || "An unknown error occurred.", variant: "destructive" });
      }
    });
  };

  return (
    <Card className={`border-border bg-card/40 backdrop-blur-sm transition-all duration-300 ${!enabled ? 'opacity-60 grayscale-[0.5]' : 'hover:border-primary/40 hover:shadow-[0_4px_20px_rgba(0,240,255,0.05)]'} flex flex-col`}>
      <CardHeader className="pb-3 border-b border-border/50">
        <div className="flex items-start justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-muted-foreground" />
              <CardTitle className="font-mono text-lg text-primary drop-shadow-[0_0_5px_rgba(0,240,255,0.2)]">/{command.name}</CardTitle>
            </div>
            <CardDescription className="text-xs">{command.description}</CardDescription>
          </div>
          <Switch 
            checked={enabled} 
            onCheckedChange={setEnabled} 
            className="data-[state=checked]:bg-primary"
          />
        </div>
        <div className="mt-3">
          <CategoryBadge category={command.category} />
        </div>
      </CardHeader>
      <CardContent className="pt-4 flex-1">
        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2 block">Response Template</label>
        <Textarea 
          value={response}
          onChange={(e) => setResponse(e.target.value)}
          className="min-h-[120px] font-mono text-sm bg-background/50 border-border/60 focus-visible:ring-primary/50 resize-y leading-relaxed text-foreground/90"
        />
      </CardContent>
      <CardFooter className="pt-0 justify-end border-t border-border/20 mt-2 px-6 pb-4">
        <div className="w-full flex items-center justify-between">
          <span className="text-xs text-muted-foreground italic">
            {isDirty ? "Unsaved changes" : ""}
          </span>
          <Button 
            size="sm" 
            disabled={!isDirty || updateCommand.isPending} 
            onClick={handleSave}
            className={`font-mono uppercase tracking-wider text-xs ${isDirty ? 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_15px_rgba(0,240,255,0.3)]' : 'bg-muted text-muted-foreground border border-border'}`}
          >
            {updateCommand.isPending ? <Terminal className="w-3.5 h-3.5 mr-2 animate-spin" /> : <Save className="w-3.5 h-3.5 mr-2" />}
            Save
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

export default function Commands() {
  const { data: commands, isLoading } = useGetCommands();

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <Terminal className="w-8 h-8 text-primary drop-shadow-[0_0_8px_rgba(0,240,255,0.4)]" /> 
          Command Registry
        </h1>
        <p className="text-muted-foreground mt-2">Configure slash command responses and availability.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="border-border bg-card/40">
              <CardHeader className="pb-3 border-b border-border/50">
                <Skeleton className="h-6 w-1/2 bg-muted/50" />
                <Skeleton className="h-3 w-3/4 mt-2 bg-muted/50" />
                <Skeleton className="h-5 w-16 mt-3 bg-muted/50 rounded-full" />
              </CardHeader>
              <CardContent className="pt-4">
                <Skeleton className="h-24 w-full bg-muted/50" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : commands?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-border/50 rounded-lg bg-card/10">
          <AlertCircle className="w-12 h-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No commands found</h3>
          <p className="text-muted-foreground text-sm max-w-sm mt-1">The bot hasn't registered any commands yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {commands?.map((cmd) => (
            <CommandCard key={cmd.name} command={cmd} />
          ))}
        </div>
      )}
    </div>
  );
}
