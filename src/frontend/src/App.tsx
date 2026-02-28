import AboutSection from "@/components/AboutSection";
import AdminPanel from "@/components/AdminPanel";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import GallerySection from "@/components/GallerySection";
import HeroSection from "@/components/HeroSection";
import Navbar from "@/components/Navbar";
import { Toaster } from "@/components/ui/sonner";
import { useClaimAdmin } from "@/hooks/useClaimAdmin";
import { AnimatePresence } from "motion/react";
import { useState } from "react";

export default function App() {
  const [adminOpen, setAdminOpen] = useState(false);

  // Claim admin automatically if this is the first user to log in
  useClaimAdmin();

  return (
    <div className="min-h-screen bg-background text-foreground grain-overlay">
      <Navbar onAdminOpen={() => setAdminOpen(true)} />

      <main>
        <HeroSection />

        {/* Thin gold divider */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />

        <GallerySection />

        {/* Thin gold divider */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

        <AboutSection />

        <ContactSection />
      </main>

      <Footer />

      <AnimatePresence>
        {adminOpen && <AdminPanel onClose={() => setAdminOpen(false)} />}
      </AnimatePresence>

      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: "oklch(0.13 0.006 285)",
            border: "1px solid oklch(0.22 0.008 285)",
            color: "oklch(0.94 0.008 75)",
          },
        }}
      />
    </div>
  );
}
