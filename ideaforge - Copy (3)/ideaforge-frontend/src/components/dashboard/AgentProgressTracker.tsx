import { 
  Lightbulb, 
  Eye, 
  Palette, 
  FileText, 
  Film, 
  Clapperboard,
  CheckCircle2,
  Loader2,
  Circle
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface AgentStatus {
  id: string;
  name: string;
  status: "pending" | "running" | "completed" | "error";
  progress?: number;
  output?: string;
}

interface AgentProgressTrackerProps {
  agents: AgentStatus[];
}

const agentIcons = {
  "idea-analyzer": Lightbulb,
  "vision-expander": Eye,
  "ui-designer": Palette,
  "script-writer": FileText,
  "shot-planner": Clapperboard,
  "video-assembler": Film,
};

const agentColors = {
  "idea-analyzer": "from-yellow-500 to-orange-500",
  "vision-expander": "from-purple-500 to-pink-500",
  "ui-designer": "from-blue-500 to-cyan-500",
  "script-writer": "from-green-500 to-emerald-500",
  "shot-planner": "from-red-500 to-pink-500",
  "video-assembler": "from-primary to-accent",
};

const AgentProgressTracker = ({ agents }: AgentProgressTrackerProps) => {
  return (
    <div className="space-y-4">
      <h3 className="font-display text-lg font-semibold flex items-center gap-2">
        Agent Progress
        <span className="text-xs font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
          {agents.filter(a => a.status === "completed").length}/{agents.length}
        </span>
      </h3>

      <div className="space-y-3">
        {agents.map((agent, index) => {
          const Icon = agentIcons[agent.id as keyof typeof agentIcons] || Circle;
          const color = agentColors[agent.id as keyof typeof agentColors] || "from-muted to-muted";

          return (
            <div
              key={agent.id}
              className={cn(
                "glass-card p-4 transition-all duration-300",
                agent.status === "running" && "border-primary/30 shadow-glow-sm",
                agent.status === "completed" && "border-green-500/30"
              )}
            >
              <div className="flex items-center gap-4">
                {/* Icon */}
                <div className={cn(
                  "relative p-2.5 rounded-xl shrink-0",
                  agent.status === "pending" && "bg-muted",
                  agent.status !== "pending" && `bg-gradient-to-br ${color}`
                )}>
                  <Icon className={cn(
                    "h-5 w-5",
                    agent.status === "pending" ? "text-muted-foreground" : "text-white"
                  )} />
                  {agent.status === "running" && (
                    <div className={`absolute inset-0 rounded-xl bg-gradient-to-br ${color} blur-xl opacity-50 animate-pulse`} />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-4 mb-1">
                    <span className={cn(
                      "font-medium text-sm truncate",
                      agent.status === "pending" && "text-muted-foreground"
                    )}>
                      {agent.name}
                    </span>
                    
                    {/* Status Indicator */}
                    <div className="shrink-0">
                      {agent.status === "pending" && (
                        <Circle className="h-4 w-4 text-muted-foreground" />
                      )}
                      {agent.status === "running" && (
                        <Loader2 className="h-4 w-4 text-primary animate-spin" />
                      )}
                      {agent.status === "completed" && (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      )}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {agent.status === "running" && agent.progress !== undefined && (
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
                        style={{ width: `${agent.progress}%` }}
                      />
                    </div>
                  )}

                  {/* Output Preview */}
                  {agent.status === "completed" && agent.output && (
                    <p className="text-xs text-muted-foreground truncate">
                      {agent.output}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AgentProgressTracker;
