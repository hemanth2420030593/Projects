import {
  Lightbulb,
  Eye,
  Palette,
  FileText,
  Film,
  Clapperboard
} from "lucide-react";

const agents = [
  {
    id: 1,
    name: "Idea Analyzer Agent",
    description: "Deconstructs your concept into key themes, audience insights, and core messaging pillars.",
    icon: Lightbulb,
    color: "from-yellow-500 to-orange-500",
  },
  {
    id: 2,
    name: "Vision Expander Agent",
    description: "Transforms initial ideas into rich visual concepts with mood boards and style direction.",
    icon: Eye,
    color: "from-purple-500 to-pink-500",
  },
  {
    id: 3,
    name: "UI/UX Designer Agent",
    description: "Creates stunning interface mockups and interactive product demonstrations.",
    icon: Palette,
    color: "from-blue-500 to-cyan-500",
  },
  {
    id: 4,
    name: "Script Writer Agent",
    description: "Crafts compelling narratives with perfect pacing for maximum engagement.",
    icon: FileText,
    color: "from-green-500 to-emerald-500",
  },
  {
    id: 5,
    name: "Shot Planner Agent",
    description: "Designs cinematic shot sequences with dynamic camera movements and transitions.",
    icon: Clapperboard,
    color: "from-red-500 to-pink-500",
  },
  {
    id: 6,
    name: "Video Assembler Agent",
    description: "Orchestrates all elements into a polished, launch-ready explainer video.",
    icon: Film,
    color: "from-primary to-accent",
  },
];

const AgentTimeline = () => {
  return (
    <section id="agents" className="py-24 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-primary/10 rounded-full blur-[128px]" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="inline-block text-sm font-medium text-primary mb-4">
            AI AGENT WORKFLOW
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-6">
            Six Specialized Agents,{" "}
            <span className="gradient-text">One Vision</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Our multi-agent system collaborates seamlessly to transform your raw ideas
            into polished, engaging explainer videos.
          </p>
        </div>

        {/* Timeline */}
        <div className="relative max-w-4xl mx-auto">
          {/* Connecting Line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-primary/50 to-transparent hidden md:block" />

          <div className="space-y-8">
            {agents.map((agent, index) => (
              <div
                key={agent.id}
                className={`flex items-center gap-8 ${index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                  }`}
              >
                {/* Card */}
                <div className="flex-1 group">
                  <div className="glass-card p-6 hover:border-primary/30 transition-all duration-300 group-hover:shadow-glow-sm">
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className={`relative p-3 rounded-xl bg-gradient-to-br ${agent.color} shrink-0`}>
                        <agent.icon className="h-6 w-6 text-white" />
                        <div className={`absolute inset-0 rounded-xl bg-gradient-to-br ${agent.color} blur-xl opacity-50 group-hover:opacity-75 transition-opacity`} />
                      </div>

                      {/* Content */}
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-mono text-primary bg-primary/10 px-2 py-0.5 rounded">
                            STEP {agent.id}
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                          {agent.name}
                        </h3>
                        <p className="text-muted-foreground text-sm">
                          {agent.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Timeline Node */}
                <div className="hidden md:flex items-center justify-center w-12 h-12 shrink-0">
                  <div className="relative">
                    <div className="w-4 h-4 rounded-full bg-gradient-to-r from-primary to-accent" />
                    <div className="absolute inset-0 w-4 h-4 rounded-full bg-gradient-to-r from-primary to-accent blur-md opacity-75" />
                  </div>
                </div>

                {/* Spacer */}
                <div className="flex-1 hidden md:block" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AgentTimeline;
