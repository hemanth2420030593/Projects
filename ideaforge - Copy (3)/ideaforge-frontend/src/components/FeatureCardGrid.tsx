import {
  Wand2,
  Layout,
  Video,
  Mic,
  Layers,
  Glasses
} from "lucide-react";

const features = [
  {
    icon: Wand2,
    title: "AI Script Generation",
    description: "Generate compelling scripts tailored to your product and audience in seconds.",
    available: true,
  },
  {
    icon: Layout,
    title: "UI/UX Mockups",
    description: "Auto-generate stunning interface designs and interactive product demos.",
    available: true,
  },
  {
    icon: Video,
    title: "Cinematic Shot Planning", // Keep cinematic if it refers to shot planning technique
    description: "Designs cinematic shot sequences with dynamic camera movements and transitions suitable for explainers.",
    available: true,
  },
  {
    icon: Mic,
    title: "AI Voiceover",
    description: "Natural-sounding voiceovers with multiple voice options and languages.",
    available: true,
  },
  {
    icon: Layers,
    title: "Explainer Video Assembly",
    description: "Seamlessly combine all assets into polished, export-ready videos.",
    available: true,
  },
  {
    icon: Glasses,
    title: "AR Preview",
    description: "Preview your explainer videos in augmented reality before launch.",
    available: false,
  },
];

const FeatureCardGrid = () => {
  return (
    <section id="features" className="py-24 relative">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />

      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="inline-block text-sm font-medium text-accent mb-4">
            POWERFUL FEATURES
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-6">
            Everything You Need to{" "}
            <span className="gradient-text">Create Magic</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A complete toolkit for transforming ideas into stunning explainer videos
            with the power of AI.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative"
            >
              {/* Gradient Border Effect */}
              <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-accent rounded-2xl opacity-0 group-hover:opacity-100 blur transition-all duration-500" />

              <div className="relative glass-card p-6 h-full hover:border-transparent transition-all duration-300">
                {/* Coming Soon Badge */}
                {!feature.available && (
                  <div className="absolute top-4 right-4">
                    <span className="text-xs font-medium text-accent bg-accent/10 px-2 py-1 rounded-full border border-accent/20">
                      Coming Soon
                    </span>
                  </div>
                )}

                {/* Icon */}
                <div className="relative mb-6">
                  <div className={`inline-flex p-3 rounded-xl ${feature.available ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                    <feature.icon className="h-6 w-6" />
                  </div>
                  {feature.available && (
                    <div className="absolute inset-0 bg-primary/20 rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  )}
                </div>

                {/* Content */}
                <h3 className={`font-display text-xl font-semibold mb-3 ${feature.available ? 'group-hover:text-primary' : 'text-muted-foreground'} transition-colors`}>
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureCardGrid;
