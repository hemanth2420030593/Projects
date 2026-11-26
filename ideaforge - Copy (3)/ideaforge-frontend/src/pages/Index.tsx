import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AgentTimeline from "@/components/AgentTimeline";
import FeatureCardGrid from "@/components/FeatureCardGrid";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <AgentTimeline />
      <FeatureCardGrid />
      <Footer />
    </div>
  );
};

export default Index;
