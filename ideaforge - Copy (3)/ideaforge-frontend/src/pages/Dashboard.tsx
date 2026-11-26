import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import IdeaInputForm from "@/components/dashboard/IdeaInputForm";
import AgentProgressTracker, { AgentStatus } from "@/components/dashboard/AgentProgressTracker";
import VideoPreviewPanel from "@/components/dashboard/VideoPreviewPanel";
import { toast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const initialAgents: AgentStatus[] = [
  { id: "explainer", name: "Content & Design Agents", status: "pending" },
  { id: "producer", name: "Production & Assembly Agents", status: "pending" },
];

const Dashboard = () => {
  const [agents, setAgents] = useState<AgentStatus[]>(initialAgents);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedScript, setGeneratedScript] = useState<string>();
  const [videoPath, setVideoPath] = useState<string>();

  const handleFormSubmit = async (data: any) => {
    if (!data.projectName || !data.description) {
      toast({
        title: "Missing Information",
        description: "Please fill in the project name and description.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    setAgents(initialAgents); // Reset agents

    try {
      // Step 1: Start Explainer (Content Generation)
      setAgents(prev => prev.map(a => a.id === "explainer" ? { ...a, status: "running", progress: 0 } : a));

      toast({ title: "Starting IdeaForge...", description: "Agents are brainstorming and scripting..." });

      const explainerRes = await api.startExplainer(data.description, data.language);

      setAgents(prev => prev.map(a => a.id === "explainer" ? { ...a, status: "completed", output: "Concept, Script & Visuals Ready" } : a));

      // Update script preview if available (assuming data structure)
      if (explainerRes.data?.script_agent?.script) {
        setGeneratedScript(explainerRes.data.script_agent.script);
      }

      // Step 2: Production (Assets & Assembly)
      setAgents(prev => prev.map(a => a.id === "producer" ? { ...a, status: "running", progress: 0 } : a));
      toast({ title: "Production Started", description: "Generating assets, voiceover, and assembling video..." });

      const projectId = crypto.randomUUID();
      const productionData = { ...explainerRes.data, project_id: projectId };

      // Start Polling for Progress
      const pollInterval = setInterval(async () => {
        try {
          const prog = await api.getProjectProgress(projectId);
          setAgents(prev => prev.map(a => a.id === "producer" ? { ...a, progress: prog.progress } : a));
        } catch (e) {
          console.error("Poll error", e);
        }
      }, 1000);

      try {
        const productionRes = await api.produceExplainer(productionData);

        clearInterval(pollInterval);
        setAgents(prev => prev.map(a => a.id === "producer" ? { ...a, status: "completed", output: "Video Rendered Successfully", progress: 100 } : a));

        if (productionRes.video_path) {
          // Construct full URL if path is relative
          const fullVideoUrl = `http://localhost:8000/outputs/${productionRes.video_path.split(/[/\\]/).pop()}`;
          setVideoPath(fullVideoUrl);
        }

        toast({
          title: "Video Generation Complete!",
          description: "Your professional explainer video is ready for preview.",
        });
      } catch (err) {
        clearInterval(pollInterval);
        throw err;
      }

    } catch (error: any) {
      console.error("Generation failed:", error);
      toast({
        title: "Generation Failed",
        description: error.message || "An error occurred during video generation.",
        variant: "destructive",
      });
      setAgents(prev => prev.map(a => a.status === "running" ? { ...a, status: "error" } : a));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerate = () => {
    // implement if needed, or just clear and start over
    window.location.reload();
  };

  const handleDownload = () => {
    if (videoPath) {
      const link = document.createElement('a');
      link.href = videoPath;
      link.download = 'ideaforge_video.mp4';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({
        title: "Download Started",
        description: "Your video download should begin shortly.",
      });
    }
  };

  return (
    <DashboardLayout>
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left Column - Input & Progress */}
        <div className="space-y-8">
          <div className="glass-card p-6">
            <h2 className="font-display text-xl font-semibold mb-6">
              Create New Vision
            </h2>
            <IdeaInputForm onSubmit={handleFormSubmit} isLoading={isGenerating} />
          </div>

          <AgentProgressTracker agents={agents} />
        </div>

        {/* Right Column - Preview */}
        <div>
          <VideoPreviewPanel
            script={generatedScript}
            onRegenerate={handleRegenerate}
            onDownload={handleDownload}
            videoUrl={videoPath}
          />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
