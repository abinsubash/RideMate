import Footer from "../../../components/layout/PublicFooter";
import Navbar from "../../../components/layout/PublicNavbar";
import CallToAction from "../components/CallToAction";
import Hero from "../components/Hero";
import HowItWorks from "../components/HowItWorks";
import WhyRideMate from "../components/WhyRideMate";
import TrustIndicators from "../components/TrustIndicators";
import Benefits from "../components/Benefits";
import FAQ from "../components/FAQ";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <TrustIndicators />
        <HowItWorks />
        <Benefits />
        <WhyRideMate />
        <FAQ />
        <CallToAction />
      </main>
      <Footer />
    </div>
  );
}
