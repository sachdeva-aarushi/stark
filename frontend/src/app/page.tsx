import { Navbar } from "@/components/home/Navbar";
import { HeroSection } from "@/components/home/HeroSection";
import { ProblemSection } from "@/components/home/ProblemSection";
import { PlatformSection } from "@/components/home/PlatformSection";
import { ProcessSection } from "@/components/home/ProcessSection";
import { StudioSection } from "@/components/home/StudioSection";
import { WhyStarkSection } from "@/components/home/WhyStarkSection";
import { OpenDesignSection } from "@/components/home/OpenDesignSection";
import { CloseSection } from "@/components/home/CloseSection";
import { Footer } from "@/components/home/Footer";
import { SmoothScrollProvider } from "@/components/home/providers/SmoothScrollProvider";

export default function MarketingHomePage() {
  return (
    <SmoothScrollProvider>
      <div className="min-h-screen bg-white text-slate antialiased selection:bg-slate-deep selection:text-white">
        <Navbar />
        <main>
          <HeroSection />
          <ProblemSection />
          <PlatformSection />
          <ProcessSection />
          <StudioSection />
          <WhyStarkSection />
          <OpenDesignSection />
          <CloseSection />
        </main>
        <Footer />
      </div>
    </SmoothScrollProvider>
  );
}
