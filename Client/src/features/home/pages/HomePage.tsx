import Footer from "../../../components/layout/PublicFooter";
import Navbar from "../../../components/layout/PublicNavbar";
import CallToAction from "../components/CallToAction";
import Hero from "../components/Hero";
import HowItWorks from "../components/HowItWorks";
import WhyRideMate from "../components/WhyRideMate";
import TrustIndicators from "../components/TrustIndicators";
import Benefits from "../components/Benefits";
import FAQ from "../components/FAQ";
import { useAuth } from "../../auth/context/useAuth";
import AuthenticatedNavbar from "../../../components/layout/AuthenticatedNavbar";
export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  return (
    <div className="flex min-h-screen flex-col">
      {isLoading ? null : isAuthenticated ? (
        <AuthenticatedNavbar />
      ) : (
        <Navbar />
      )}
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
