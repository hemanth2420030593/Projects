import { Button } from "@/components/ui/button";
import {
  Play,
  Download,
  RefreshCw,
  Maximize2,
  Volume2,
  Image
} from "lucide-react";

interface VideoPreviewPanelProps {
  videoUrl?: string;
  script?: string;
  mockups?: string[];
  onRegenerate: () => void;
  onDownload: () => void;
}

const VideoPreviewPanel = ({
  videoUrl,
  script,
  mockups = [],
  onRegenerate,
  onDownload
}: VideoPreviewPanelProps) => {
  return (
    <div className="space-y-6">
      {/* Video Player */}
      <div className="glass-card overflow-hidden">
        <div className="aspect-video bg-secondary/50 relative group">
          {videoUrl ? (
            <video
              src={videoUrl}
              className="w-full h-full object-cover"
              controls
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                  <Play className="h-8 w-8 text-muted-foreground" />
                </div>
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary to-accent opacity-20 blur-xl animate-pulse" />
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Video preview will appear here
              </p>
            </div>
          )}

          {/* Video Controls Overlay */}
          {videoUrl && (
            <div className="absolute bottom-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button variant="glass" size="icon" className="h-8 w-8">
                <Volume2 className="h-4 w-4" />
              </Button>
              <Button variant="glass" size="icon" className="h-8 w-8">
                <Maximize2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="p-4 border-t border-border/30 flex items-center gap-3">
          <Button variant="hero" className="flex-1" onClick={onDownload}>
            <Download className="h-4 w-4" />
            Download Video
          </Button>
          <Button variant="glass" onClick={onRegenerate}>
            <RefreshCw className="h-4 w-4" />
            Regenerate
          </Button>
        </div>
      </div>

      {/* Generated Script - REMOVED per user request */}
      {/* UI Mockups - REMOVED per user request */}
    </div>
  );
};

export default VideoPreviewPanel;
