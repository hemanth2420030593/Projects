import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play, Sparkles, X } from "lucide-react";
import { Link } from "react-router-dom";

const HeroSection = () => {
  const [showVideo, setShowVideo] = useState(false);

  return (
    <section className="relative min-h-screen pt-32 pb-20 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-hero-gradient" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px] animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/20 rounded-full blur-[128px] animate-pulse-glow delay-500" />

      {/* Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px),
                           linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}
      />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8 animate-fade-in">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm text-primary font-medium">Powered by Multi-Agent AI</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight mb-6 animate-fade-in">
            Transform Ideas into <br />
            <span className="gradient-text text-glow">Professional Explainer Videos</span>
          </h1>

          {/* Subtext */}
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: "0.1s" }}>
            IdeaForge Explainer AI uses multi-agent intelligence to transform raw ideas
            into launch-ready explainer videos. From concept to visual reality in minutes.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-slide-up delay-200">
            <Link to="/dashboard">
              <Button variant="hero" size="xl">
                Create Your Vision
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Button variant="glass" size="xl" onClick={() => setShowVideo(true)}>
              <Play className="h-5 w-5" />
              View Demo
            </Button>
          </div>

          {/* Dashboard Preview */}
          <div className="relative animate-slide-up delay-300">
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 pointer-events-none" />
            <div className="glass-card-glow p-2 rounded-3xl overflow-hidden">
              <div className="relative rounded-2xl overflow-hidden bg-card border border-border/50">
                {/* Mock Dashboard UI */}
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-destructive" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500" />
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                    </div>
                    <div className="h-4 w-48 bg-muted rounded-full" />
                  </div>

                  {/* Dashboard Content */}
                  <div className="grid grid-cols-12 gap-4">
                    {/* Sidebar Mock */}
                    <div className="col-span-3 space-y-3">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className={`h-10 rounded-lg ${i === 0 ? 'bg-primary/20 border border-primary/30' : 'bg-muted/50'}`} />
                      ))}
                    </div>

                    {/* Main Content Mock */}
                    <div className="col-span-9 space-y-4">
                      <div className="h-8 w-64 bg-muted/50 rounded-lg" />
                      <div className="grid grid-cols-3 gap-4">
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className="glass-card p-4 space-y-3">
                            <div className="h-24 bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg animate-pulse-glow" />
                            <div className="h-3 w-full bg-muted/50 rounded" />
                            <div className="h-3 w-2/3 bg-muted/30 rounded" />
                          </div>
                        ))}
                      </div>
                      <div className="h-32 bg-muted/30 rounded-lg" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Modal */}
      {showVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-lg animate-in fade-in duration-200">
          <div className="relative w-full max-w-5xl aspect-video rounded-2xl overflow-hidden glass-card shadow-2xl animate-in zoom-in-95 duration-200">
            <button
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-background/50 hover:bg-background/80 transition-colors"
              onClick={() => setShowVideo(false)}
            >
              <X className="h-6 w-6" />
            </button>
            <video
              src="/final_explainer.mp4"
              controls
              autoPlay
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      )}
    </section>
  );
};

export default HeroSection;
